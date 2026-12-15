import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { addFamilyMember } from '@/lib/family-db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    if (!body.full_name || !body.relationship_to_head) {
      return NextResponse.json(
        { success: false, error: 'Full name and relationship to family head are required.' },
        { status: 400 }
      );
    }

    const member = await addFamilyMember(
      id,
      {
        full_name: body.full_name,
        relationship_to_head: body.relationship_to_head,
        date_of_birth: body.date_of_birth,
        gender: body.gender,
        mobile: body.mobile,
        email: body.email,
        marital_status: body.marital_status,
        occupation: body.occupation,
        education: body.education,
        address: body.address,
        profile_photo: body.profile_photo,
        member_role: body.member_role,
        community_status: body.community_status,
        linked_profile_id: body.linked_profile_id,
      },
      auth.adminIdentifier
    );

    return NextResponse.json({
      success: true,
      message: `Added ${member.full_name} (${member.member_code}).`,
      member,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to add member';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
