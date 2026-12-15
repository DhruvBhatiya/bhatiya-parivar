import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import {
  getBirthdaySettings,
  listBirthdayNotifications,
  updateBirthdaySettings,
} from '@/lib/birthday-service';

export async function GET() {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [settings, notifications] = await Promise.all([
      getBirthdaySettings(),
      listBirthdayNotifications(100),
    ]);
    return NextResponse.json({ success: true, settings, notifications });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load birthday settings';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.wishes_enabled === 'boolean') updates.wishes_enabled = body.wishes_enabled;
    if (typeof body.email_enabled === 'boolean') updates.email_enabled = body.email_enabled;
    if (typeof body.whatsapp_enabled === 'boolean') updates.whatsapp_enabled = body.whatsapp_enabled;
    if (typeof body.custom_message === 'string' && body.custom_message.trim()) {
      updates.custom_message = body.custom_message.trim();
    }
    if (typeof body.notification_time === 'string' && /^\d{2}:\d{2}$/.test(body.notification_time)) {
      updates.notification_time = body.notification_time;
    }
    if (typeof body.timezone === 'string' && body.timezone.trim()) {
      updates.timezone = body.timezone.trim();
    }

    const settings = await updateBirthdaySettings(updates, auth.adminIdentifier);
    return NextResponse.json({ success: true, settings });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update birthday settings';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
