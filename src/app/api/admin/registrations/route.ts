import { NextRequest, NextResponse } from 'next/server';
import { isSupabaseConfigured, requireFamilyAdmin } from '@/lib/family-auth';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET() {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      success: true,
      familyRegistrations: [],
      committeeRegistrations: [],
    });
  }

  const adminClient = createAdminClient();
  const [famRes, yuvaRes] = await Promise.all([
    adminClient
      .from('family_members')
      .select('id, full_name, mobile, email, member_code, family_id, registration_status, auth_user_id, created_at, families(family_name, family_code, city)')
      .not('auth_user_id', 'is', null)
      .order('created_at', { ascending: false }),
    adminClient
      .from('yuva_committee_members')
      .select('id, full_name, designation, mobile, email, is_active, registration_status, auth_user_id, created_at')
      .not('auth_user_id', 'is', null)
      .order('created_at', { ascending: false }),
  ]);

  return NextResponse.json({
    success: true,
    familyRegistrations: famRes.data || [],
    committeeRegistrations: yuvaRes.data || [],
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const type = body.type === 'committee' ? 'committee' : 'family';
    const id = String(body.id || '').trim();
    const registrationStatus =
      body.registration_status === 'APPROVED' ||
      body.registration_status === 'REJECTED' ||
      body.registration_status === 'PENDING'
        ? body.registration_status
        : null;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Record ID is required.' }, { status: 400 });
    }

    const adminClient = createAdminClient();

    if (type === 'family') {
      if (!registrationStatus) {
        return NextResponse.json(
          { success: false, error: 'Valid registration_status is required.' },
          { status: 400 }
        );
      }

      const { data, error } = await adminClient
        .from('family_members')
        .update({ registration_status: registrationStatus })
        .eq('id', id)
        .select('*')
        .single();

      if (error || !data) {
        return NextResponse.json(
          { success: false, error: error?.message || 'Failed to update family registration.' },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, record: data });
    }

    // Committee registration approval + optional designation assignment
    const updates: Record<string, unknown> = {};
    if (registrationStatus) {
      updates.registration_status = registrationStatus;
      updates.is_active = registrationStatus === 'APPROVED';
    }
    if (typeof body.designation === 'string' && body.designation.trim()) {
      updates.designation = body.designation.trim();
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ success: false, error: 'No valid updates provided.' }, { status: 400 });
    }

    const { data, error } = await adminClient
      .from('yuva_committee_members')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error || !data) {
      return NextResponse.json(
        { success: false, error: error?.message || 'Failed to update committee registration.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, record: data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Approval update failed.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
