import { NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { getExpenses, recordExpense } from '@/lib/yuva-db';

export async function GET() {
  try {
    const expenses = await getExpenses();
    return NextResponse.json({ success: true, expenses });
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
    const {
      title,
      description,
      category,
      amount,
      expense_date,
      payment_method,
      paid_to,
      receipt_url,
      recorded_by,
      approved_by,
    } = body;

    if (!title || !category || !amount || !expense_date || !paid_to) {
      return NextResponse.json({
        success: false,
        error: 'Title, category, amount, expense date, and paid to are required.',
      }, { status: 400 });
    }

    const newExpense = await recordExpense({
      title,
      description,
      category,
      amount: Number(amount),
      expense_date,
      payment_method: payment_method || 'UPI',
      paid_to,
      receipt_url,
      recorded_by: recorded_by || 'Treasurer',
      approved_by,
    });

    return NextResponse.json({
      success: true,
      message: 'Expense recorded successfully.',
      expense: newExpense,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

