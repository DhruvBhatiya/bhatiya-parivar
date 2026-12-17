import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import {
  createJobRecord,
  getJobDashboardStats,
  getJobSyncSettings,
  listAllJobsForAdmin,
  listJobSyncLogs,
  validateAndNormalizeJobInput,
} from '@/lib/jobs-db';
import { CreateJobInput } from '@/types/jobs';

export async function GET() {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [jobs, stats, syncSettings, syncLogs] = await Promise.all([
      listAllJobsForAdmin(),
      getJobDashboardStats(),
      getJobSyncSettings(),
      listJobSyncLogs(25),
    ]);

    return NextResponse.json({
      success: true,
      jobs,
      stats,
      syncSettings,
      syncLogs,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch admin jobs data';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const validation = validateAndNormalizeJobInput(body, true);
    if (!validation.valid) {
      return NextResponse.json({ success: false, error: validation.error }, { status: 400 });
    }

    const job = await createJobRecord(
      validation.data as CreateJobInput,
      auth.adminIdentifier || 'ADMIN'
    );

    return NextResponse.json({ success: true, job }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create job listing';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
