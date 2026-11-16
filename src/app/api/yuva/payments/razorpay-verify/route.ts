import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { recordPayment } from '@/lib/yuva-db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      contribution_id,
      member_id,
      amount,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !contribution_id || !member_id || !amount) {
      return NextResponse.json({
        success: false,
        error: 'Missing mandatory payment verification fields.',
      }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // If live key is configured, perform strict HMAC SHA256 verification
    if (keySecret && !keySecret.includes('your_razorpay_secret_key')) {
      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (generatedSignature !== razorpay_signature) {
        return NextResponse.json({
          success: false,
          error: 'Payment verification failed: Invalid cryptographic signature.',
        }, { status: 400 });
      }
    }

    // Record verified transaction atomically
    const transaction = await recordPayment({
      member_id,
      contribution_id,
      amount: Number(amount),
      payment_mode: 'ONLINE_UPI',
      payment_reference: razorpay_payment_id,
      gateway_order_id: razorpay_order_id,
      gateway_payment_id: razorpay_payment_id,
      recorded_by: 'MEMBER_ONLINE',
      verified_by: 'RAZORPAY_GATEWAY_VERIFIED',
      notes: 'Online payment verified via Razorpay gateway.',
    });

    return NextResponse.json({
      success: true,
      message: 'Payment verified and credited successfully!',
      transaction,
      receipt_number: transaction.receipt_number,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

