import { NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { getTransactions, recordPayment, getTransactionByReceiptNumber } from '@/lib/yuva-db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const member_id = searchParams.get('member_id') || undefined;
    const receipt_number = searchParams.get('receipt_number');

    if (receipt_number) {
      const txn = await getTransactionByReceiptNumber(receipt_number);
      if (!txn) {
        return NextResponse.json({ success: false, error: 'Receipt not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, transaction: txn });
    }

    const transactions = await getTransactions(member_id);
    return NextResponse.json({ success: true, transactions });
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
      member_id,
      contribution_id,
      amount,
      payment_mode,
      payment_reference,
      notes,
      recorded_by,
      verified_by,
    } = body;

    if (!member_id || !contribution_id || !amount || !payment_mode) {
      return NextResponse.json({
        success: false,
        error: 'Member, Contribution, Amount, and Payment Mode are required.',
      }, { status: 400 });
    }

    const transaction = await recordPayment({
      member_id,
      contribution_id,
      amount: Number(amount),
      payment_mode,
      payment_reference,
      notes,
      recorded_by: recorded_by || 'Admin/Treasurer',
      verified_by: verified_by || recorded_by || 'Admin/Treasurer',
    });

    return NextResponse.json({
      success: true,
      message: `Payment of ₹${amount} recorded and verified. Receipt #${transaction.receipt_number} generated.`,
      transaction,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

