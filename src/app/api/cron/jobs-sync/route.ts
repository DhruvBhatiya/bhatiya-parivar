import { NextRequest, NextResponse } from 'next/server';
import { getJobSyncSettings } from '@/lib/jobs-db';
import { runGovernmentJobSync } from '@/lib/jobs-sync';

function isCronAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  const authHeader = request.headers.get('authorization');
  if (authHeader === `Bearer ${secret}`) return true;

  const customHeader = request.headers.get('x-cron-secret');
  if (customHeader === secret) return true;

  return false;
}

async function handleCron(request: NextRequest) {
  if (!process.env.CRON_SECRET) {
    return NextResponse.json(
      { success: false, error: 'CRON_SECRET is not configured on the server.' },
      { status: 503 }
    );
  }

  if (!isCronAuthorized(request)) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const settings = await getJobSyncSettings();
    if (settings?.sync_frequency === 'MANUAL') {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason: 'Sync frequency is set to MANUAL by Admin.',
      });
    }

    const summary = await runGovernmentJobSync({ triggeredBy: 'CRON_SCHEDULER' });
    return NextResponse.json({ success: true, summary });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Scheduled jobs sync failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return handleCron(request);
}

export async function POST(request: NextRequest) {
  return handleCron(request);
}
