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

    if (!identifier.includes('@')) {
      const digits = normalizeMobile(identifier);
      if (digits.length < 6) {
        return NextResponse.json(
          { success: false, error: 'Please enter a valid email or mobile number.' },
          { status: 400 }
        );
      }

      const { data: matched } = await adminClient
        .from('yuva_committee_members')
        .select('auth_user_id, email')
        .ilike('mobile', `%${digits}%`)
        .not('auth_user_id', 'is', null)
        .limit(1)
        .maybeSingle();

      if (!matched?.auth_user_id) {
        return NextResponse.json(
          {
            success: false,
            error: 'No registered Yuva Committee account found for this mobile number.',
          },
          { status: 401 }
        );
      }

      const { data: userLookup } = await adminClient.auth.admin.getUserById(matched.auth_user_id);
      if (!userLookup.user?.email) {
        return NextResponse.json(
          { success: false, error: 'Yuva Committee account credentials could not be resolved.' },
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
        { success: false, error: 'Invalid Yuva Committee credentials.' },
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

    if (hasAdminRole(roles) && !roles.includes('YUVA_COMMITTEE_MEMBER')) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: false,
          error: 'Administrator accounts cannot sign in here. Please use the Admin Login.',
        },
        { status: 403 }
      );
    }

    if (roles.includes('FAMILY_MEMBER') && !roles.includes('YUVA_COMMITTEE_MEMBER')) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: false,
          error:
            'Family Member accounts cannot sign in through Yuva Committee Login. Please use Family Login.',
        },
        { status: 403 }
      );
    }

    if (!roles.includes('YUVA_COMMITTEE_MEMBER')) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: false,
          error: 'This account is not registered as a Yuva Committee Member.',
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      role: 'YUVA_COMMITTEE_MEMBER',
      redirectTo: '/yuva-committee/dashboard',
      message: 'Welcome to the Yuva Committee Dashboard.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Committee login failed.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
