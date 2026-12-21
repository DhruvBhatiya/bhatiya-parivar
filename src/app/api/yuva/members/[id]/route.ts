import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { getMemberById, updateMemberStatus, updateMemberProfile } from '@/lib/yuva-db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const member = await getMemberById(id);

    if (!member) {
      return NextResponse.json({ success: false, error: 'Member not found.' }, { status: 404 });
    }

    // Public privacy filtering
    const safeMember = {
      ...member,
      mobile: member.show_contact_public ? member.mobile : undefined,
      email: member.show_contact_public ? member.email : undefined,
      address: member.show_contact_public ? member.address : undefined,
    };

    return NextResponse.json({ success: true, member: safeMember });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const adminAuth = await requireFamilyAdmin();
    const cookieStore = await cookies();
    const memberSessionId = cookieStore.get('yuva_member_session')?.value;

    if (body.action === 'UPDATE_STATUS') {
      if (!adminAuth.authorized) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
      }
      const { status, adminName } = body;
      if (!['ACTIVE', 'INACTIVE', 'REJECTED'].includes(status)) {
        return NextResponse.json({ success: false, error: 'Invalid status.' }, { status: 400 });
      }

      const updated = await updateMemberStatus(id, status, adminName || 'Admin');
      return NextResponse.json({ success: true, message: `Member status set to ${status}.`, member: updated });
    }

    if (!adminAuth.authorized && memberSessionId !== id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Profile field updates (only admins can change designation_id)
    const updated = await updateMemberProfile(id, {
      full_name: body.full_name,
      mobile: body.mobile,
      address: body.address,
      bio: body.bio,
      profile_image: body.profile_image,
      show_contact_public: body.show_contact_public,
      ...(adminAuth.authorized ? { designation_id: body.designation_id } : {}),
    });

    return NextResponse.json({ success: true, message: 'Profile updated successfully.', member: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

