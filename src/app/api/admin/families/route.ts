import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { createFamily, listFamilies, addFamilyMember } from '@/lib/family-db';

export async function GET(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const includeMembers = searchParams.get('includeMembers') === 'true';
    const families = await listFamilies({ includeMembers });
    return NextResponse.json({ success: true, families });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch families';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      family_code,
      family_name,
      family_head_name,
      primary_contact,
      alternate_contact,
      email,
      address,
      city,
      state,
      postal_code,
      family_photo,
      description,
      registration_date,
      status,
      is_public,
      head_dob,
      head_gender,
      head_occupation,
      head_education,
      head_marital_status,
      initial_members,
    } = body;

    if (!family_name || !family_head_name || !primary_contact || !address || !city) {
      return NextResponse.json(
        {
          success: false,
          error: 'Family name, family head name, primary contact, address, and city are required.',
        },
        { status: 400 }
      );
    }

    const family = await createFamily(
      {
        family_code,
        family_name,
        family_head_name,
        primary_contact,
        alternate_contact,
        email,
        address,
        city,
        state,
        postal_code,
        family_photo,
        description,
        registration_date,
        status,
        is_public,
        head_dob,
        head_gender,
        head_occupation,
        head_education,
        head_marital_status,
      },
      auth.adminIdentifier
    );

    if (Array.isArray(initial_members) && initial_members.length > 0) {
      for (const m of initial_members) {
        if (m.full_name && m.relationship_to_head) {
          await addFamilyMember(
            family.id,
            {
              full_name: m.full_name,
              relationship_to_head: m.relationship_to_head,
              date_of_birth: m.date_of_birth,
              gender: m.gender,
              mobile: m.mobile,
              email: m.email,
              marital_status: m.marital_status,
              occupation: m.occupation,
              education: m.education,
              address: m.address,
              member_role: m.member_role === 'Family Head' ? 'Family Head' : 'Member',
              community_status: m.community_status,
            },
            auth.adminIdentifier
          );
        }
      }
    }

    const refreshed = await listFamilies({ includeMembers: true });
    const createdFull = refreshed.find((f) => f.id === family.id) || family;

    return NextResponse.json({
      success: true,
      message: `Family ${createdFull.family_code} created successfully.`,
      family: createdFull,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create family';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
