import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { removeFamilyMember, updateFamilyMember } from '@/lib/family-db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; memberId: string }> }
) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id, memberId } = await params;
    const body = await request.json();
    const updated = await updateFamilyMember(id, memberId, body, auth.adminIdentifier);
    return NextResponse.json({
      success: true,
      message: 'Family member updated successfully.',
      member: updated,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update member';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; memberId: string }> }
) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id, memberId } = await params;
    await removeFamilyMember(id, memberId, auth.adminIdentifier);
    return NextResponse.json({
      success: true,
      message: 'Family member removed successfully.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to remove member';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
