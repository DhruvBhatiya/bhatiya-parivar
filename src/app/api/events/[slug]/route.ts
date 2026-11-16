import { NextRequest, NextResponse } from 'next/server';
import { getEventBySlug, updateEvent, deleteEvent } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/auth';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const isAuth = await isAdminAuthenticated();
    const event = await getEventBySlug(slug, { includeDraft: isAuth });

    if (!event) {
      return NextResponse.json(
        { success: false, error: 'Event not found or unpublished' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, event });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error fetching event' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const { slug } = await params;
    const currentEvent = await getEventBySlug(slug, { includeDraft: true });
    if (!currentEvent) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const allowedUpdates = [
      'title',
      'slug',
      'description',
      'eventDate',
      'location',
      'coverImage',
      'status',
      'category',
    ];

    const updates: Record<string, any> = {};
    for (const key of allowedUpdates) {
      if (body[key] !== undefined) {
        updates[key] = body[key];
      }
    }

    const updatedEvent = await updateEvent(currentEvent.id, updates);

    return NextResponse.json({
      success: true,
      message: 'Event updated successfully',
      event: updatedEvent,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error updating event' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const { slug } = await params;
    const currentEvent = await getEventBySlug(slug, { includeDraft: true });
    if (!currentEvent) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }

    const success = await deleteEvent(currentEvent.id);

    return NextResponse.json({
      success,
      message: success ? 'Event deleted successfully' : 'Failed to delete event',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error deleting event' },
      { status: 500 }
    );
  }
}

