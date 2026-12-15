import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { updateYuvaCommitteeMember } from '@/lib/yuva-committee-db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    if (
      body.monthly_contribution !== undefined &&
      (isNaN(Number(body.monthly_contribution)) || Number(body.monthly_contribution) < 0)
    ) {
      return NextResponse.json(
        { success: false, error: 'Monthly contribution must be a non-negative number.' },
        { status: 400 }
      );
    }

    const member = await updateYuvaCommitteeMember(id, {
      full_name: body.full_name,
      designation: body.designation,
      mobile: body.mobile,
      email: body.email,
      joining_date: body.joining_date,
      monthly_contribution:
        body.monthly_contribution !== undefined ? Number(body.monthly_contribution) : undefined,
      is_active: typeof body.is_active === 'boolean' ? body.is_active : undefined,
    });

    return NextResponse.json({
      success: true,
      message: 'Committee member updated successfully.',
      member,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update member';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
