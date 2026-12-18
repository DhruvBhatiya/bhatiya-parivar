import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import {
  createAnnouncement,
  listAdminAnnouncements,
} from '@/lib/announcements-db';
import { AnnouncementStatus } from '@/types/announcements';

export async function GET(req: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const sp = req.nextUrl.searchParams;
    const search = sp.get('search') || undefined;
    const category = sp.get('category') || 'all';
    const status = (sp.get('status') || 'all') as AnnouncementStatus | 'all';
    const publishedDate = sp.get('publishedDate') || undefined;

    const announcements = await listAdminAnnouncements({
      search,
      category,
      status,
      publishedDate,
    });

    return NextResponse.json({ success: true, announcements });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to list announcements';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    if (!body?.title || !body?.short_description || !body?.content) {
      return NextResponse.json(
        {
          success: false,
          error: 'Title, short description, and content are required.',
        },
        { status: 400 }
      );
    }

    const created = await createAnnouncement(
      body,
      null,
      auth.adminIdentifier || 'Admin'
    );

    return NextResponse.json(
      { success: true, announcement: created },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to create announcement';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
