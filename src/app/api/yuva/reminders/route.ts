import { NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { sendReminder, getReminderLogs } from '@/lib/yuva-db';

export async function GET() {
  try {
    const auth = await requireFamilyAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const reminders = await getReminderLogs();
    return NextResponse.json({ success: true, reminders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireFamilyAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { items, message, channel, sent_by } = body;

    // Supports single or bulk reminders:
    // items: Array of { member_id, contribution_id }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false, error: 'No recipients provided.' }, { status: 400 });
    }

    const results = [];
    for (const item of items) {
      const log = await sendReminder({
        member_id: item.member_id,
        contribution_id: item.contribution_id,
        channel: channel || 'WEBSITE',
        message: message || 'Your Yuva Committee monthly contribution of ₹50 is pending. Please complete your contribution at your earliest convenience. Thank you for supporting Bhatiya Parivar.',
        sent_by: sent_by || 'Admin/Treasurer',
      });
      results.push(log);
    }

    return NextResponse.json({
      success: true,
      message: `Sent reminder to ${results.length} member(s) successfully.`,
      reminders: results,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

