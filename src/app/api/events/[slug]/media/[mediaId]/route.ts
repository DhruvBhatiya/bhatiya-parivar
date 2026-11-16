import { NextRequest, NextResponse } from 'next/server';
import { deleteEventMedia } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/auth';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string; mediaId: string }> }
) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const { mediaId } = await params;
    const success = await deleteEventMedia(mediaId);

    return NextResponse.json({
      success,
      message: success ? 'Media item deleted' : 'Media item not found',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error deleting media item' },
      { status: 500 }
    );
  }
}

