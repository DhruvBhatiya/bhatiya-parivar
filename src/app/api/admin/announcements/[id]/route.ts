import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import {
  deleteAnnouncement,
  updateAnnouncement,
} from '@/lib/announcements-db';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await updateAnnouncement(id, body);
    return NextResponse.json({ success: true, announcement: updated });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to update announcement';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    await deleteAnnouncement(id);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to delete announcement';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
