import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import {
  retryBirthdayNotification,
  runDailyBirthdayNotifications,
} from '@/lib/birthday-service';

export async function POST(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (body.action === 'RETRY' && typeof body.notificationId === 'string') {
      const record = await retryBirthdayNotification(body.notificationId, auth.adminIdentifier);
      return NextResponse.json({ success: true, record });
    }

    const summary = await runDailyBirthdayNotifications({
      triggeredBy: auth.adminIdentifier,
    });
    return NextResponse.json({ success: true, summary });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Birthday run failed';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
