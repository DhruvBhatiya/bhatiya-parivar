import { NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { getMembers, getAllMembersForAdmin, createMemberProfile } from '@/lib/yuva-db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const isAdmin = searchParams.get('admin') === 'true';

    if (isAdmin) {
      const auth = await requireFamilyAdmin();
      if (!auth.authorized) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
      }
    }

    const members = isAdmin ? await getAllMembersForAdmin() : await getMembers(false);
    return NextResponse.json({ success: true, members });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { full_name, email, mobile, address, bio, profile_image, designation_id } = body;

    if (!full_name || !email || !mobile) {
      return NextResponse.json({ success: false, error: 'Full name, email, and mobile are required.' }, { status: 400 });
    }

    const newProfile = await createMemberProfile({
      full_name,
      email,
      mobile,
      address,
      bio,
      profile_image,
      designation_id,
      membership_status: 'PENDING',
    });

    return NextResponse.json({
      success: true,
      message: 'Registration submitted successfully! Membership is pending committee approval.',
      member: newProfile,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

