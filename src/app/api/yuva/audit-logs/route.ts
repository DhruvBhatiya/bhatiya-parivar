import { NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { getAuditLogs } from '@/lib/yuva-db';

export async function GET() {
  try {
    const auth = await requireFamilyAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const logs = await getAuditLogs();
    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

