import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { sanitizeOptionalUrl, updateJobSyncSettings } from '@/lib/jobs-db';
import { runGovernmentJobSync } from '@/lib/jobs-sync';

export async function POST() {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const summary = await runGovernmentJobSync({
      triggeredBy: `ADMIN:${auth.adminIdentifier || 'ADMIN'}`,
    });
    return NextResponse.json({ success: true, summary });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Job synchronization failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const updates: {
      ojas_enabled?: boolean;
      ojas_url?: string;
      maru_gujarat_enabled?: boolean;
      maru_gujarat_feed_url?: string;
      auto_publish_imported?: boolean;
      sync_frequency?: 'DAILY' | 'TWICE_DAILY' | 'MANUAL';
    } = {};

    if (typeof body.ojas_enabled === 'boolean') updates.ojas_enabled = body.ojas_enabled;
    if (typeof body.maru_gujarat_enabled === 'boolean')
      updates.maru_gujarat_enabled = body.maru_gujarat_enabled;
    if (typeof body.auto_publish_imported === 'boolean')
      updates.auto_publish_imported = body.auto_publish_imported;

    if (typeof body.ojas_url === 'string') {
      const valid = sanitizeOptionalUrl(body.ojas_url);
      if (!valid) {
        return NextResponse.json({ success: false, error: 'Invalid OJAS URL.' }, { status: 400 });
      }
      updates.ojas_url = valid;
    }

    if (typeof body.maru_gujarat_feed_url === 'string') {
      const valid = sanitizeOptionalUrl(body.maru_gujarat_feed_url);
      if (!valid) {
        return NextResponse.json(
          { success: false, error: 'Invalid Maru Gujarat feed URL.' },
          { status: 400 }
        );
      }
      updates.maru_gujarat_feed_url = valid;
    }

    if (
      body.sync_frequency === 'DAILY' ||
      body.sync_frequency === 'TWICE_DAILY' ||
      body.sync_frequency === 'MANUAL'
    ) {
      updates.sync_frequency = body.sync_frequency;
    }

    const settings = await updateJobSyncSettings(updates, auth.adminIdentifier || 'ADMIN');
    return NextResponse.json({ success: true, settings });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update sync settings';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
