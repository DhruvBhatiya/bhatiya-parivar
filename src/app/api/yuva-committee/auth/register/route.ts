import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/family-auth';
import { normalizeMobile } from '@/lib/portal-auth';

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ success: true, invited: false, designation: null });
  }

  const { searchParams } = new URL(request.url);
  const email = (searchParams.get('email') || '').trim().toLowerCase();
  const mobile = normalizeMobile(searchParams.get('mobile') || '');

  if (!email && mobile.length < 6) {
    return NextResponse.json({ success: true, invited: false, designation: null });
  }

  const adminClient = createAdminClient();
  let query = adminClient
    .from('yuva_committee_members')
    .select('id, designation, is_active, auth_user_id')
    .limit(1);

  if (email && mobile.length >= 6) {
    query = query.or(`email.ilike.${email},mobile.ilike.%${mobile}%`);
  } else if (email) {
    query = query.ilike('email', email);
  } else {
    query = query.ilike('mobile', `%${mobile}%`);
  }

  const { data } = await query.maybeSingle();
  if (!data) {
    return NextResponse.json({ success: true, invited: false, designation: null });
  }

  return NextResponse.json({
    success: true,
    invited: true,
    alreadyRegistered: Boolean(data.auth_user_id),
    designation: data.designation,
  });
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
    const fullName = String(body.full_name || '').trim();
    const mobileRaw = String(body.mobile || '').trim();
    const mobileDigits = normalizeMobile(mobileRaw);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const confirmPassword = String(body.confirm_password || '');
    const profilePhoto =
      typeof body.profile_photo === 'string' && body.profile_photo.trim()
        ? body.profile_photo.trim()
        : null;
    const address =
      typeof body.address === 'string' && body.address.trim() ? body.address.trim() : null;

    if (fullName.length < 2) {
      return NextResponse.json({ success: false, error: 'Full name is required.' }, { status: 400 });
    }
    if (mobileDigits.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'A valid email address is required.' },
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

    const adminClient = createAdminClient();

    // Check existing committee record by email or mobile
    const { data: existingCommitteeRows } = await adminClient
      .from('yuva_committee_members')
      .select('*')
      .or(`email.ilike.${email},mobile.ilike.%${mobileDigits}%`);

    const existingCommittee = existingCommitteeRows?.[0] || null;
    if (existingCommittee?.auth_user_id) {
      return NextResponse.json(
        {
          success: false,
          error: 'This Yuva Committee Member already has a registered account. Please log in.',
        },
        { status: 409 }
      );
    }

    // Check if email already exists in auth.users
    const { data: authUsersData } = await adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    const existingAuthUser = (authUsersData?.users || []).find(
      (u) => u.email?.toLowerCase() === email
    );
    if (existingAuthUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'An account with this email already exists in Supabase. Please log in.',
        },
        { status: 409 }
      );
    }

    // Create Supabase Auth user
    const { data: createdAuth, error: authCreateError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (authCreateError || !createdAuth.user) {
      return NextResponse.json(
        { success: false, error: authCreateError?.message || 'Failed to create auth account.' },
        { status: 400 }
      );
    }

    const authUserId = createdAuth.user.id;

    try {
      // Assign strictly YUVA_COMMITTEE_MEMBER role (never Admin!)
      await adminClient.from('user_roles').insert({
        user_id: authUserId,
        role: 'YUVA_COMMITTEE_MEMBER',
      });

      let registrationStatus: 'PENDING' | 'APPROVED' = 'PENDING';

      if (existingCommittee) {
        // Link to Admin-assigned committee record, preserving Admin-assigned designation
        registrationStatus = existingCommittee.is_active ? 'APPROVED' : 'PENDING';
        await adminClient
          .from('yuva_committee_members')
          .update({
            auth_user_id: authUserId,
            full_name: fullName,
            mobile: mobileDigits,
            email,
            profile_photo: profilePhoto,
            address,
            registration_status: registrationStatus,
          })
          .eq('id', existingCommittee.id);
      } else {
        // New self-registration starts as PENDING and inactive until Admin approves
        const { error: insertErr } = await adminClient.from('yuva_committee_members').insert({
          full_name: fullName,
          designation: 'Executive Committee Member',
          mobile: mobileDigits,
          email,
          joining_date: new Date().toISOString().slice(0, 10),
          monthly_contribution: 50,
          is_active: false,
          profile_photo: profilePhoto,
          address,
          auth_user_id: authUserId,
          registration_status: 'PENDING',
        });
        if (insertErr) {
          throw new Error(insertErr.message);
        }
      }

      const supabase = await createServerSupabaseClient();
      await supabase.auth.signInWithPassword({ email, password });

      return NextResponse.json(
        {
          success: true,
          redirectTo: '/yuva-committee/dashboard',
          registrationStatus,
          message:
            registrationStatus === 'APPROVED'
              ? 'Yuva Committee account activated! Redirecting to your dashboard.'
              : 'Yuva Committee registration submitted! Awaiting Admin approval.',
        },
        { status: 201 }
      );
    } catch (innerErr: unknown) {
      await adminClient.auth.admin.deleteUser(authUserId);
      throw innerErr;
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Committee registration failed.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
