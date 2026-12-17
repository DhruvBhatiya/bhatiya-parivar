import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireYuvaCommitteeSession } from '@/lib/portal-auth';
import { listPublicYuvaCommitteeMembers } from '@/lib/yuva-committee-db';
import { getEvents } from '@/lib/db';

export async function GET() {
  const session = await requireYuvaCommitteeSession();
  if (!session.authorized) {
    if (session.reason === 'PENDING' || session.reason === 'REJECTED') {
      return NextResponse.json({
        success: true,
        accessGranted: false,
        registrationStatus: session.reason,
        message: session.message,
      });
    }
    return NextResponse.json(
      { success: false, error: session.message },
      { status: session.reason === 'UNAUTHENTICATED' ? 401 : 403 }
    );
  }

  const [directory, events] = await Promise.all([
    listPublicYuvaCommitteeMembers(),
    getEvents({ status: 'published' }),
  ]);

  return NextResponse.json({
    success: true,
    accessGranted: true,
    committeeMember: session.committeeMember,
    directory,
    events: events.slice(0, 6),
  });
}

export async function PATCH(request: NextRequest) {
  const session = await requireYuvaCommitteeSession();
  if (!session.authorized) {
    return NextResponse.json(
      { success: false, error: session.message },
      { status: session.reason === 'UNAUTHENTICATED' ? 401 : 403 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, string | null> = {};

    // Permitted own profile fields only (never designation, is_active, or registration_status)
    if (typeof body.full_name === 'string' && body.full_name.trim().length >= 2) {
      updates.full_name = body.full_name.trim();
    }
    if (typeof body.mobile === 'string') {
      updates.mobile = body.mobile.trim() || null;
    }
    if (typeof body.address === 'string') {
      updates.address = body.address.trim() || null;
    }
    if (typeof body.profile_photo === 'string') {
      updates.profile_photo = body.profile_photo.trim() || null;
    }

    const adminClient = createAdminClient();
    const { data, error } = await adminClient
      .from('yuva_committee_members')
      .update(updates)
      .eq('id', session.committeeMember.id)
      .eq('auth_user_id', session.userId)
      .select('*')
      .single();

    if (error || !data) {
      return NextResponse.json(
        { success: false, error: error?.message || 'Failed to update profile.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, committeeMember: data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Profile update failed.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
