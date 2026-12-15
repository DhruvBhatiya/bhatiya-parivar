import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import {
  createYuvaCommitteeMember,
  listYuvaCommitteeMembers,
} from '@/lib/yuva-committee-db';

export async function GET() {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const members = await listYuvaCommitteeMembers();
    return NextResponse.json({ success: true, members });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load committee members';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body.full_name || typeof body.full_name !== 'string' || !body.full_name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Full name is required.' },
        { status: 400 }
      );
    }

    if (
      body.monthly_contribution !== undefined &&
      (isNaN(Number(body.monthly_contribution)) || Number(body.monthly_contribution) < 0)
    ) {
      return NextResponse.json(
        { success: false, error: 'Monthly contribution must be a non-negative number.' },
        { status: 400 }
      );
    }

    const member = await createYuvaCommitteeMember({
      full_name: body.full_name,
      designation: body.designation,
      mobile: body.mobile,
      email: body.email,
      joining_date: body.joining_date,
      monthly_contribution:
        body.monthly_contribution !== undefined ? Number(body.monthly_contribution) : 50,
      is_active: typeof body.is_active === 'boolean' ? body.is_active : true,
    });

    return NextResponse.json({
      success: true,
      message: `Added ${member.full_name} to Yuva Committee.`,
      member,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to add member';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
