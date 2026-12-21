import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { setAdminSession, verifyAdminPassword } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/family-auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getUserRolesFromDb, hasAdminRole } from '@/lib/portal-auth';
import { checkRateLimit, maskEmail, recordFailedAttempt, resetAttempts } from '@/lib/auth-security';
import {
  ADMIN_OTP_COOKIE_NAME,
  clearOtpChallengeCookie,
  getOtpChallengeCookie,
  MAX_OTP_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  sendSupabaseEmailOtp,
  setOtpChallengeCookie,
  verifySupabaseEmailOtp,
} from '@/lib/otp-service';

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

async function ensureConfiguredAdminSupabaseUser(email: string): Promise<string | null> {
  const adminClient = createAdminClient();
  const { data: usersData } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const existing = (usersData?.users || []).find((u) => u.email?.toLowerCase() === email);
  if (existing) {
    const roles = await getUserRolesFromDb(existing.id);
    if (!hasAdminRole(roles)) {
      await adminClient.from('user_roles').upsert({ user_id: existing.id, role: 'SUPER_ADMIN' }, { onConflict: 'user_id,role' });
    }
    return existing.id;
  }

  const internalPassword = crypto.randomBytes(24).toString('base64url');
  const { data: created, error } = await adminClient.auth.admin.createUser({
    email,
    password: internalPassword,
    email_confirm: true,
    user_metadata: {
      full_name: 'Administrator',
      username: (process.env.ADMIN_USERNAME || 'admin').toLowerCase(),
      portal_role: 'ADMIN',
    },
  });
  if (error || !created.user) return null;

  await adminClient.from('user_roles').insert({
    user_id: created.user.id,
    role: 'SUPER_ADMIN',
  });
  return created.user.id;
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Supabase Auth is required for Administrator Email OTP verification.' },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action : 'INITIATE';

    if (action === 'VERIFY_OTP') {
      const otp = String(body.otp || '').trim();
      if (!/^\d{6}$/.test(otp)) {
        return NextResponse.json(
          { success: false, error: 'Please enter a valid 6-digit verification OTP.' },
          { status: 400 }
        );
      }

      const challenge = await getOtpChallengeCookie(ADMIN_OTP_COOKIE_NAME);
      if (!challenge || challenge.portal !== 'admin') {
        return NextResponse.json(
          { success: false, error: 'Admin verification session expired. Please enter username and password again.' },
          { status: 401 }
        );
      }

      const rateKey = `admin-otp:${ip}:${challenge.email}`;
      const limit = checkRateLimit(rateKey, MAX_OTP_ATTEMPTS);
      if (!limit.allowed) {
        return NextResponse.json(
          { success: false, error: `Too many failed OTP attempts. Try again in ${limit.retryAfterSeconds}s.` },
          { status: 429 }
        );
      }

      if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
        await clearOtpChallengeCookie(ADMIN_OTP_COOKIE_NAME);
        return NextResponse.json(
          { success: false, error: 'Maximum OTP attempts exceeded. Please restart Admin login.' },
          { status: 429 }
        );
      }

      const verified = await verifySupabaseEmailOtp(challenge.email, otp);
      if (!verified.ok || !verified.userId) {
        recordFailedAttempt(rateKey, MAX_OTP_ATTEMPTS);
        await setOtpChallengeCookie(ADMIN_OTP_COOKIE_NAME, {
          ...challenge,
          attempts: challenge.attempts + 1,
        });
        return NextResponse.json(
          { success: false, error: 'Invalid or expired Email OTP.' },
          { status: 401 }
        );
      }

      const roles = await getUserRolesFromDb(verified.userId);
      const configuredAdminEmail = (process.env.ADMIN_EMAIL || 'admin@bhatiyaparivar.com').toLowerCase();
      if (!hasAdminRole(roles) && challenge.email.toLowerCase() !== configuredAdminEmail) {
        const supabase = await createServerSupabaseClient();
        await supabase.auth.signOut();
        await clearOtpChallengeCookie(ADMIN_OTP_COOKIE_NAME);
        return NextResponse.json(
          { success: false, error: 'Access denied: Administrator role required.' },
          { status: 403 }
        );
      }

      resetAttempts(rateKey);
      await clearOtpChallengeCookie(ADMIN_OTP_COOKIE_NAME);
      await setAdminSession(challenge.email);

      return NextResponse.json({
        success: true,
        role: 'ADMIN',
        redirectTo: '/admin/dashboard',
        message: 'Administrator authenticated with Email OTP.',
      });
    }

    if (action === 'RESEND_OTP') {
      const challenge = await getOtpChallengeCookie(ADMIN_OTP_COOKIE_NAME);
      if (!challenge || challenge.portal !== 'admin') {
        return NextResponse.json(
          { success: false, error: 'Admin verification session expired. Please sign in again.' },
          { status: 401 }
        );
      }

      const elapsed = Math.floor((Date.now() - challenge.lastSentAt) / 1000);
      if (elapsed < OTP_RESEND_COOLDOWN_SECONDS) {
        return NextResponse.json(
          {
            success: false,
            error: `Please wait ${OTP_RESEND_COOLDOWN_SECONDS - elapsed}s before requesting another OTP.`,
          },
          { status: 429 }
        );
      }

      const sent = await sendSupabaseEmailOtp(challenge.email);
      if (!sent.ok) {
        return NextResponse.json(
          { success: false, error: sent.error || 'Failed to resend Email OTP.' },
          { status: 400 }
        );
      }

      await setOtpChallengeCookie(ADMIN_OTP_COOKIE_NAME, {
        ...challenge,
        attempts: 0,
        lastSentAt: Date.now(),
        exp: Date.now() + 10 * 60 * 1000,
      });

      return NextResponse.json({
        success: true,
        maskedEmail: maskEmail(challenge.email),
        cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
        message: 'A new Email OTP has been sent to the registered administrator email.',
      });
    }

    // Step 1: Username + Password verification (never grants session without Step 2 Email OTP)
    const username = String(body.username || body.identifier || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username and password are required.' },
        { status: 400 }
      );
    }

    const rateKey = `admin-login:${ip}:${username}`;
    const limit = checkRateLimit(rateKey, MAX_OTP_ATTEMPTS);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many failed login attempts. Try again in ${limit.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    let verifiedEmail: string | null = null;
    let verifiedUserId: string | null = null;

    // A) Try Supabase Auth user lookup by email or user_metadata.username
    const adminClient = createAdminClient();
    const { data: usersData } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const matchedUser = (usersData?.users || []).find((u) => {
      const uEmail = u.email?.toLowerCase();
      const uUsername = typeof u.user_metadata?.username === 'string' ? u.user_metadata.username.toLowerCase() : '';
      return uEmail === username || (uUsername && uUsername === username);
    });

    if (matchedUser?.email) {
      const supabase = await createServerSupabaseClient();
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: matchedUser.email.toLowerCase(),
        password,
      });
      if (!authError && authData.user) {
        await supabase.auth.signOut(); // Hold session until Email OTP is verified
        const roles = await getUserRolesFromDb(authData.user.id);
        if (hasAdminRole(roles)) {
          verifiedEmail = matchedUser.email.toLowerCase();
          verifiedUserId = authData.user.id;
        }
      }
    }

    // B) Fallback to configured ADMIN_USERNAME / ADMIN_EMAIL + ADMIN_PASSWORD
    if (!verifiedEmail) {
      const configuredAdminEmail = (process.env.ADMIN_EMAIL || 'admin@bhatiyaparivar.com').toLowerCase();
      const configuredAdminUsername = (process.env.ADMIN_USERNAME || 'admin').toLowerCase();
      const isValidAdminId = username === configuredAdminUsername || username === configuredAdminEmail;
      const isValidPassword = await verifyAdminPassword(password);

      if (isValidAdminId && isValidPassword) {
        const uid = await ensureConfiguredAdminSupabaseUser(configuredAdminEmail);
        if (uid) {
          verifiedEmail = configuredAdminEmail;
          verifiedUserId = uid;
        }
      }
    }

    if (!verifiedEmail || !verifiedUserId) {
      recordFailedAttempt(rateKey, MAX_OTP_ATTEMPTS);
      return NextResponse.json(
        { success: false, error: 'Invalid administrator credentials.' },
        { status: 401 }
      );
    }

    resetAttempts(rateKey);

    // Send Email OTP to verified admin email
    const otpSent = await sendSupabaseEmailOtp(verifiedEmail);
    if (!otpSent.ok) {
      return NextResponse.json(
        { success: false, error: otpSent.error || 'Failed to send administrator Email OTP.' },
        { status: 500 }
      );
    }

    await setOtpChallengeCookie(ADMIN_OTP_COOKIE_NAME, {
      portal: 'admin',
      email: verifiedEmail,
      userId: verifiedUserId,
      attempts: 0,
      lastSentAt: Date.now(),
      exp: Date.now() + 10 * 60 * 1000,
    });

    return NextResponse.json({
      success: true,
      step: 'OTP_REQUIRED',
      maskedEmail: maskEmail(verifiedEmail),
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      message: 'Credentials verified. Enter the 6-digit Email OTP sent to your registered admin email.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Admin authentication failed.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
