import { NextRequest, NextResponse } from 'next/server';
import {
  getHomepageAnnouncements,
  getPublicAnnouncements,
} from '@/lib/announcements-db';

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get('scope') || 'homepage';
    const announcements =
      scope === 'all'
        ? await getPublicAnnouncements()
        : await getHomepageAnnouncements();

    return NextResponse.json({
      success: true,
      announcements,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to load announcements';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
