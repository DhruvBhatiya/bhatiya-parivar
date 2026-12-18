import { NextRequest, NextResponse } from 'next/server';
import { getPublicAnnouncementBySlug } from '@/lib/announcements-db';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { announcement, related } = await getPublicAnnouncementBySlug(slug);

    if (!announcement) {
      return NextResponse.json(
        { success: false, error: 'Announcement not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      announcement,
      related,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to load announcement';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
