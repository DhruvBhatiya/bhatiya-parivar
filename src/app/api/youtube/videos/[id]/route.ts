import { NextRequest, NextResponse } from 'next/server';
import { deleteVideo } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/auth';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: 'Video ID is required' }, { status: 400 });
  }

  const deleted = await deleteVideo(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Video not found or already deleted' }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: 'Video removed successfully' });
}
