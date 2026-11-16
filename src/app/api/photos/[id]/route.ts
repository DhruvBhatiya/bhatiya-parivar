import { NextRequest, NextResponse } from 'next/server';
import { updatePhoto, deletePhoto, getPhotoById } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/auth';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const photo = await getPhotoById(id);
  if (!photo) {
    return NextResponse.json({ success: false, error: 'Photo not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, photo });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { title, description, category, tags } = body;

  const updated = await updatePhoto(id, {
    ...(title ? { title: title.trim() } : {}),
    ...(description !== undefined ? { description: description.trim() } : {}),
    ...(category ? { category: category.trim() } : {}),
    ...(Array.isArray(tags) ? { tags } : {}),
  });

  if (!updated) {
    return NextResponse.json({ success: false, error: 'Photo not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, photo: updated, message: 'Photo metadata updated' });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const deleted = await deletePhoto(id);
  if (!deleted) {
    return NextResponse.json({ success: false, error: 'Photo not found or already deleted' }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: 'Photo deleted successfully' });
}
