import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/family-auth';
import { getUserRolesFromDb, hasAdminRole, normalizeMobile } from '@/lib/portal-auth';

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Supabase is not configured on the server.' },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const identifier = String(body.identifier || '').trim();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: 'Mobile number or email and password are required.' },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();
    let authEmail = identifier.toLowerCase();

    // If not an email, resolve from family_members mobile ONLY
    if (!identifier.includes('@')) {
      const digits = normalizeMobile(identifier);
      if (digits.length < 6) {
        return NextResponse.json(
          { success: false, error: 'Please enter a valid email or mobile number.' },
          { status: 400 }
        );
      }

      const { data: matched } = await adminClient
        .from('family_members')
        .select('auth_user_id, email')
        .ilike('mobile', `%${digits}%`)
        .not('auth_user_id', 'is', null)
        .limit(1)
        .maybeSingle();

      if (!matched?.auth_user_id) {
        return NextResponse.json(
          { success: false, error: 'No registered Family Member account found for this mobile number.' },
          { status: 401 }
        );
      }

      const { data: userLookup } = await adminClient.auth.admin.getUserById(matched.auth_user_id);
      if (!userLookup.user?.email) {
        return NextResponse.json(
          { success: false, error: 'Family Member account credentials could not be resolved.' },
          { status: 401 }
        );
      }
      authEmail = userLookup.user.email.toLowerCase();
    }

    const supabase = await createServerSupabaseClient();
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password,
    });

    if (authError || !authData.user) {
      if (authError?.message?.toLowerCase().includes('email not confirmed')) {
        return NextResponse.json(
          {
            success: false,
            error: 'Please verify your email address via OTP before logging in.',
          },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { success: false, error: 'Invalid Family Member credentials.' },
        { status: 401 }
      );
    }

    if (!authData.user.email_confirmed_at) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: false,
          error: 'Please verify your email address via OTP before logging in.',
        },
        { status: 403 }
      );
    }

    const roles = await getUserRolesFromDb(authData.user.id);

    // Reject Admin & Yuva Committee accounts from Family Login
    if (hasAdminRole(roles) && !roles.includes('FAMILY_MEMBER')) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: false,
          error: 'Administrator accounts cannot sign in here. Please use the Admin Login.',
        },
        { status: 403 }
      );
    }

    if (roles.includes('YUVA_COMMITTEE_MEMBER') && !roles.includes('FAMILY_MEMBER')) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: false,
          error:
            'Yuva Committee Member accounts cannot sign in through Family Login. Please use Yuva Committee Login.',
        },
        { status: 403 }
      );
    }

    if (!roles.includes('FAMILY_MEMBER')) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: false,
          error: 'This account is not registered as a Family Member.',
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      role: 'FAMILY_MEMBER',
      redirectTo: '/family/dashboard',
      message: 'Welcome to your Family Dashboard.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Family login failed.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
