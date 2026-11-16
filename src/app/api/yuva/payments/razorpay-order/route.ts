import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { amount, contribution_id, member_id, receipt } = body;

    if (!amount || !contribution_id || !member_id) {
      return NextResponse.json({ success: false, error: 'Amount, contribution ID, and member ID are required.' }, { status: 400 });
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Amount in paise (1 INR = 100 paise)
    const amountInPaise = Math.round(Number(amount) * 100);

    // If live/test Razorpay keys are configured, call Razorpay Orders API
    if (keyId && keySecret && keyId.startsWith('rzp_') && !keyId.includes('your_key')) {
      const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const res = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${basicAuth}`,
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: 'INR',
          receipt: receipt || `rec_${Date.now()}`,
          notes: {
            contribution_id,
            member_id,
            purpose: 'Bhatiya Parivar Yuva Monthly Contribution',
          },
        }),
      });

      const orderData = await res.json();
      if (!res.ok) {
        throw new Error(orderData.error?.description || 'Razorpay order generation failed');
      }

      return NextResponse.json({
        success: true,
        order_id: orderData.id,
        amount: orderData.amount,
        currency: orderData.currency,
        key_id: keyId,
      });
    }

    // Fallback/Sandbox Order Generation for testing and preview without breaking
    const mockOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
    return NextResponse.json({
      success: true,
      order_id: mockOrderId,
      amount: amountInPaise,
      currency: 'INR',
      key_id: keyId || 'rzp_test_bhatiya_parivar',
      is_sandbox: true,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

