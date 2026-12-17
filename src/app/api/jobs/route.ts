import { NextRequest, NextResponse } from 'next/server';
import { getLastSuccessfulSyncAt, listPublicJobs } from '@/lib/jobs-db';
import { JobCategory } from '@/types/jobs';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryParam = searchParams.get('category');
    const includeExpired = searchParams.get('includeExpired') === 'true';

    const category: JobCategory | 'all' =
      categoryParam === 'government' || categoryParam === 'private' ? categoryParam : 'all';

    const [jobs, lastSyncedAt] = await Promise.all([
      listPublicJobs({ category, includeExpired }),
      getLastSuccessfulSyncAt(),
    ]);

    return NextResponse.json({
      success: true,
      jobs,
      lastSyncedAt,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load job listings';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
