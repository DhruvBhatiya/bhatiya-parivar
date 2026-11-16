import { NextResponse } from 'next/server';
import { getAuditLogs } from '@/lib/yuva-db';

export async function GET() {
  try {
    const logs = await getAuditLogs();
    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

