import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/family-auth';
import { normalizeMobile } from '@/lib/portal-auth';
import { checkRateLimit, maskEmail, recordFailedAttempt, resetAttempts } from '@/lib/auth-security';
import {
  clearOtpChallengeCookie,
  getOtpChallengeCookie,
  MAX_OTP_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  PENDING_OTP_COOKIE_NAME,
  sendSupabaseEmailOtp,
  setOtpChallengeCookie,
  verifySupabaseEmailOtp,
} from '@/lib/otp-service';

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ success: true, families: [] });
  }
  const adminClient = createAdminClient();
  const { data } = await adminClient
    .from('families')
    .select('id, family_code, family_name, city')
    .eq('status', 'ACTIVE')
    .order('family_name', { ascending: true })
    .limit(200);

  return NextResponse.json({ success: true, families: data || [] });
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Supabase is not configured on the server.' },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action : 'REGISTER';

    if (action === 'VERIFY_OTP') {
      const otp = String(body.otp || '').trim();
      if (!/^\d{6}$/.test(otp)) {
        return NextResponse.json(
          { success: false, error: 'Please enter a valid 6-digit verification OTP.' },
          { status: 400 }
        );
      }

      const challenge = await getOtpChallengeCookie(PENDING_OTP_COOKIE_NAME);
      if (!challenge || challenge.portal !== 'family') {
        return NextResponse.json(
          { success: false, error: 'Verification session expired. Please register again.' },
          { status: 400 }
        );
      }

      const rateKey = `family-otp:${challenge.email}`;
      const limit = checkRateLimit(rateKey, MAX_OTP_ATTEMPTS);
      if (!limit.allowed) {
        return NextResponse.json(
          { success: false, error: `Too many failed attempts. Try again in ${limit.retryAfterSeconds}s.` },
          { status: 429 }
        );
      }

      if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
        await clearOtpChallengeCookie(PENDING_OTP_COOKIE_NAME);
        return NextResponse.json(
          { success: false, error: 'Maximum OTP attempts exceeded. Please request a new OTP.' },
          { status: 429 }
        );
      }

      const verified = await verifySupabaseEmailOtp(challenge.email, otp);
      if (!verified.ok) {
        recordFailedAttempt(rateKey, MAX_OTP_ATTEMPTS);
        await setOtpChallengeCookie(PENDING_OTP_COOKIE_NAME, {
          ...challenge,
          attempts: challenge.attempts + 1,
        });
        return NextResponse.json(
          { success: false, error: 'Invalid or expired OTP. Please check your email and try again.' },
          { status: 400 }
        );
      }

      resetAttempts(rateKey);
      const adminClient = createAdminClient();
      await adminClient
        .from('family_members')
        .update({ registration_status: 'APPROVED' })
        .eq('auth_user_id', challenge.userId);

      await clearOtpChallengeCookie(PENDING_OTP_COOKIE_NAME);
      return NextResponse.json({
        success: true,
        redirectTo: '/family/dashboard',
        message: 'Email verified successfully! Redirecting to your Family Dashboard.',
      });
    }

    if (action === 'RESEND_OTP') {
      const challenge = await getOtpChallengeCookie(PENDING_OTP_COOKIE_NAME);
      if (!challenge || challenge.portal !== 'family') {
        return NextResponse.json(
          { success: false, error: 'Verification session expired. Please register again.' },
          { status: 400 }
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
          { success: false, error: sent.error || 'Failed to resend OTP.' },
          { status: 400 }
        );
      }

      await setOtpChallengeCookie(PENDING_OTP_COOKIE_NAME, {
        ...challenge,
        attempts: 0,
        lastSentAt: Date.now(),
        exp: Date.now() + 10 * 60 * 1000,
      });

      return NextResponse.json({
        success: true,
        maskedEmail: maskEmail(challenge.email),
        cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
        message: 'A new verification OTP has been sent to your email.',
      });
    }

    const fullName = String(body.full_name || '').trim();
    const mobileRaw = String(body.mobile || '').trim();
    const mobileDigits = normalizeMobile(mobileRaw);
    const emailInput = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = String(body.password || '');
    const confirmPassword = String(body.confirm_password || '');
    const familyIdInput = typeof body.family_id === 'string' ? body.family_id.trim() : '';
    const familyNameInput = typeof body.family_name === 'string' ? body.family_name.trim() : '';
    const address = String(body.address || '').trim();
    const city = String(body.city || '').trim();
    const profilePhoto =
      typeof body.profile_photo === 'string' && body.profile_photo.trim()
        ? body.profile_photo.trim()
        : null;
    const relationship =
      typeof body.relationship_to_head === 'string' && body.relationship_to_head.trim()
        ? body.relationship_to_head.trim()
        : 'Member';

    if (fullName.length < 2) {
      return NextResponse.json({ success: false, error: 'Full name is required.' }, { status: 400 });
    }
    if (mobileDigits.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }
    if (!emailInput || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput)) {
      return NextResponse.json(
        { success: false, error: 'A valid email address is required for OTP verification.' },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }
    if (password !== confirmPassword) {
      return NextResponse.json(
        { success: false, error: 'Password and confirm password do not match.' },
        { status: 400 }
      );
    }
    if (!address || !city) {
      return NextResponse.json(
        { success: false, error: 'Address and city are required.' },
        { status: 400 }
      );
    }
    if (!familyIdInput && !familyNameInput) {
      return NextResponse.json(
        { success: false, error: 'Please select an existing family or enter a family name.' },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();

    // Prevent duplicate family member registration by mobile or email
    const { data: existingMembers } = await adminClient
      .from('family_members')
      .select('id, mobile, email, auth_user_id')
      .or(
        emailInput
          ? `mobile.ilike.%${mobileDigits}%,email.ilike.${emailInput}`
          : `mobile.ilike.%${mobileDigits}%`
      );

    const alreadyRegistered = (existingMembers || []).find((m) => m.auth_user_id !== null);
    if (alreadyRegistered) {
      return NextResponse.json(
        {
          success: false,
          error: 'An account with this mobile number or email is already registered.',
        },
        { status: 409 }
      );
    }

    // Determine auth email (verified email required for OTP)
    const authEmail = emailInput;

    // Check if auth user already exists in Supabase
    const { data: authUsersData } = await adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    const existingAuthUser = (authUsersData?.users || []).find(
      (u) => u.email?.toLowerCase() === authEmail
    );

    if (existingAuthUser) {
      return NextResponse.json(
        {
          success: false,
          error:
            'This email or mobile is already associated with an existing account. Please log in instead.',
        },
        { status: 409 }
      );
    }

    // Create Supabase Auth user with email_confirm: false until OTP verification succeeds
    const { data: createdAuth, error: authCreateError } = await adminClient.auth.admin.createUser({
      email: authEmail,
      password,
      email_confirm: false,
      user_metadata: { full_name: fullName, portal_role: 'FAMILY_MEMBER' },
    });

    if (authCreateError || !createdAuth.user) {
      return NextResponse.json(
        { success: false, error: authCreateError?.message || 'Failed to create auth account.' },
        { status: 400 }
      );
    }

    const authUserId = createdAuth.user.id;

    try {
      // Assign strictly FAMILY_MEMBER role (never Admin or Yuva Committee)
      await adminClient.from('user_roles').insert({
        user_id: authUserId,
        role: 'FAMILY_MEMBER',
      });

      // Resolve or create Family record
      let targetFamilyId = familyIdInput;
      if (targetFamilyId) {
        const { data: fam } = await adminClient
          .from('families')
          .select('id')
          .eq('id', targetFamilyId)
          .maybeSingle();
        if (!fam) targetFamilyId = '';
      }

      if (!targetFamilyId) {
        // Check if familyNameInput matches an existing family_code (e.g. BP-0001)
        const { data: byCode } = await adminClient
          .from('families')
          .select('id')
          .ilike('family_code', familyNameInput)
          .maybeSingle();

        if (byCode) {
          targetFamilyId = byCode.id;
        } else {
          // Generate next family_code
          const { count } = await adminClient
            .from('families')
            .select('*', { count: 'exact', head: true });
          const nextNum = (count || 0) + 1;
          const familyCode = `BP-${String(nextNum).padStart(4, '0')}-${Date.now()
            .toString()
            .slice(-3)}`;

          const { data: newFam, error: famErr } = await adminClient
            .from('families')
            .insert({
              family_code: familyCode,
              family_name: familyNameInput,
              family_head_name: fullName,
              primary_contact: mobileDigits,
              email: emailInput || null,
              address,
              city,
              status: 'ACTIVE',
              is_public: false,
              created_by: 'SELF_REGISTRATION',
            })
            .select('id')
            .single();

          if (famErr || !newFam) {
            throw new Error(famErr?.message || 'Failed to create family record.');
          }
          targetFamilyId = newFam.id;
        }
      }

      // Check if an unlinked pre-existing family_members record matches mobile/email
      const unlinkedMatch = (existingMembers || []).find((m) => m.auth_user_id === null);
      if (unlinkedMatch) {
        await adminClient
          .from('family_members')
          .update({
            auth_user_id: authUserId,
            full_name: fullName,
            email: emailInput || null,
            address,
            profile_photo: profilePhoto,
            registration_status: 'PENDING',
          })
          .eq('id', unlinkedMatch.id);
      } else {
        const { count: memCount } = await adminClient
          .from('family_members')
          .select('*', { count: 'exact', head: true })
          .eq('family_id', targetFamilyId);

        const { data: famRow } = await adminClient
          .from('families')
          .select('family_code')
          .eq('id', targetFamilyId)
          .single();

        const memberCode = `${famRow?.family_code || 'BP'}-${String((memCount || 0) + 1).padStart(
          2,
          '0'
        )}-${Date.now().toString().slice(-3)}`;

        const { error: memErr } = await adminClient.from('family_members').insert({
          family_id: targetFamilyId,
          member_code: memberCode,
          full_name: fullName,
          relationship_to_head: relationship,
          mobile: mobileDigits,
          email: emailInput || null,
          address,
          profile_photo: profilePhoto,
          member_role: 'Member',
          community_status: 'Active',
          auth_user_id: authUserId,
          registration_status: 'PENDING',
          status: 'ACTIVE',
        });

        if (memErr) {
          throw new Error(memErr.message);
        }
      }

      // Send Email OTP and hold login until OTP is verified
      const otpResult = await sendSupabaseEmailOtp(authEmail);
      if (!otpResult.ok) {
        throw new Error(otpResult.error || 'Failed to send verification OTP.');
      }

      await setOtpChallengeCookie(PENDING_OTP_COOKIE_NAME, {
        portal: 'family',
        email: authEmail,
        userId: authUserId,
        attempts: 0,
        lastSentAt: Date.now(),
        exp: Date.now() + 10 * 60 * 1000,
      });

      return NextResponse.json(
        {
          success: true,
          step: 'OTP_REQUIRED',
          maskedEmail: maskEmail(authEmail),
          cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
          message: 'Verification OTP sent to your email. Please enter the 6-digit code to activate your account.',
        },
        { status: 201 }
      );
    } catch (innerErr: unknown) {
      // Rollback auth user if profile/role creation fails
      await adminClient.auth.admin.deleteUser(authUserId);
      throw innerErr;
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Family registration failed.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
