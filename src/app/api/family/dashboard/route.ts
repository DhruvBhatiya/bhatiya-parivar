import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireFamilyMemberSession } from '@/lib/portal-auth';
import { getEvents } from '@/lib/db';
import { listPublicJobs } from '@/lib/jobs-db';

export async function GET() {
  const session = await requireFamilyMemberSession();
  if (!session.authorized) {
    const status =
      session.reason === 'UNAUTHENTICATED'
        ? 401
        : session.reason === 'PENDING' || session.reason === 'REJECTED'
          ? 200
          : 403;

    if (session.reason === 'PENDING' || session.reason === 'REJECTED') {
      return NextResponse.json({
        success: true,
        accessGranted: false,
        registrationStatus: session.reason,
        message: session.message,
      });
    }

    return NextResponse.json({ success: false, error: session.message }, { status });
  }

  const adminClient = createAdminClient();
  const [familyRes, membersRes, events, jobs] = await Promise.all([
    adminClient.from('families').select('*').eq('id', session.member.family_id).maybeSingle(),
    adminClient
      .from('family_members')
      .select('id, full_name, relationship_to_head, member_role, community_status, occupation, education, profile_photo')
      .eq('family_id', session.member.family_id)
      .eq('status', 'ACTIVE')
      .order('member_role', { ascending: true }),
    getEvents({ status: 'published' }),
    listPublicJobs({ category: 'all', includeExpired: false }),
  ]);

  return NextResponse.json({
    success: true,
    accessGranted: true,
    member: session.member,
    family: familyRes.data || null,
    familyMembers: membersRes.data || [],
    events: events.slice(0, 4),
    jobs: jobs.slice(0, 4),
  });
}

export async function PATCH(request: NextRequest) {
  const session = await requireFamilyMemberSession();
  if (!session.authorized) {
    return NextResponse.json(
      { success: false, error: session.message },
      { status: session.reason === 'UNAUTHENTICATED' ? 401 : 403 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const updates: Record<string, string | null> = {};

    if (typeof body.full_name === 'string' && body.full_name.trim().length >= 2) {
      updates.full_name = body.full_name.trim();
    }
    if (typeof body.address === 'string') {
      updates.address = body.address.trim() || null;
    }
    if (typeof body.occupation === 'string') {
      updates.occupation = body.occupation.trim() || null;
    }
    if (typeof body.education === 'string') {
      updates.education = body.education.trim() || null;
    }
    if (typeof body.profile_photo === 'string') {
      updates.profile_photo = body.profile_photo.trim() || null;
    }

    const adminClient = createAdminClient();
    const { data, error } = await adminClient
      .from('family_members')
      .update(updates)
      .eq('id', session.member.id)
      .eq('auth_user_id', session.userId)
      .select('*')
      .single();

    if (error || !data) {
      return NextResponse.json(
        { success: false, error: error?.message || 'Failed to update profile.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, member: data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Profile update failed.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
