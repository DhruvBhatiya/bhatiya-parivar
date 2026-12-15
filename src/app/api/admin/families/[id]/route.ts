import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { deleteFamily, getFamilyById, updateFamily } from '@/lib/family-db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const family = await getFamilyById(id);
    if (!family) {
      return NextResponse.json({ success: false, error: 'Family not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, family });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load family';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(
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

    const allowed: Record<string, unknown> = {};
    const fields = [
      'family_name',
      'family_head_name',
      'family_head_member_id',
      'primary_contact',
      'alternate_contact',
      'email',
      'address',
      'city',
      'state',
      'postal_code',
      'family_photo',
      'description',
      'registration_date',
      'status',
      'is_public',
    ];
    for (const f of fields) {
      if (body[f] !== undefined) allowed[f] = body[f];
    }

    const updated = await updateFamily(id, allowed, auth.adminIdentifier);
    return NextResponse.json({
      success: true,
      message: 'Family updated successfully.',
      family: updated,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update family';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    await deleteFamily(id, auth.adminIdentifier);
    return NextResponse.json({ success: true, message: 'Family deleted successfully.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete family';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
