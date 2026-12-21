import { NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import {
  getMonthlyContributions,
  generateMonthlyDues,
  getContributionSettings,
  updateContributionSettings,
} from '@/lib/yuva-db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month') ? parseInt(searchParams.get('month')!) : undefined;
    const year = searchParams.get('year') ? parseInt(searchParams.get('year')!) : undefined;
    const status = searchParams.get('status') || undefined;
    const member_id = searchParams.get('member_id') || undefined;

    const contributions = await getMonthlyContributions({ month, year, status, member_id });
    const settings = await getContributionSettings();

    return NextResponse.json({ success: true, contributions, settings });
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
    const { month, year } = body;

    if (!month || !year) {
      return NextResponse.json({ success: false, error: 'Month (1-12) and Year are required.' }, { status: 400 });
    }

    const result = await generateMonthlyDues(Number(month), Number(year));
    return NextResponse.json({
      success: true,
      message: `Generated ₹50 dues for ${result.generated} active members (${result.skipped} existing or not yet joined skipped).`,
      result,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireFamilyAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { amount, due_day, is_active } = body;

    const settings = await updateContributionSettings(
      Number(amount) || 50,
      Number(due_day) || 10,
      is_active !== undefined ? is_active : true
    );

    return NextResponse.json({ success: true, message: 'Contribution configuration updated.', settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

