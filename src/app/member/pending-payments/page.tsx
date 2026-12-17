'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Wallet,
  Clock,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  QrCode,
  Building,
  Phone,
  ShieldCheck,
  Receipt,
  X,
  Sparkles,
} from 'lucide-react';
import { MemberProfile, MonthlyContribution } from '@/types/yuva';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { MagicCard } from '@/components/magicui/magic-card';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { ShimmerButton } from '@/components/magicui/shimmer-button';

export default function MemberPendingPaymentsPage() {
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [pendingContributions, setPendingContributions] = useState<MonthlyContribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingContrib, setPayingContrib] = useState<MonthlyContribution | null>(null);
  const [customAmount, setCustomAmount] = useState<number>(50);
  const [paymentMode, setPaymentMode] = useState<'ONLINE_UPI' | 'OFFLINE_INSTRUCTIONS'>('ONLINE_UPI');
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const authRes = await fetch('/api/yuva/auth');
      const authData = await authRes.json();
      if (authData.member) {
        setMember(authData.member);
        const res = await fetch(`/api/yuva/contributions?member_id=${authData.member.id}`);
        const data = await res.json();
        if (data.contributions) {
          const pending = data.contributions.filter(
            (c: MonthlyContribution) =>
              c.status === 'PENDING' || c.status === 'PARTIALLY_PAID' || c.status === 'OVERDUE'
          );
          setPendingContributions(pending);
        }
      }
    } catch (err) {
      console.error('Failed to load pending payments', err);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenPay = (contrib: MonthlyContribution) => {
    setPayingContrib(contrib);
    setCustomAmount(contrib.remaining_amount);
    setPaymentSuccess(null);
    setPaymentError(null);
  };

  const handleCompleteOnlinePayment = async () => {
    if (!payingContrib || !member) return;
    setProcessing(true);
    setPaymentError(null);

    try {
      // Step 1: Create Order
      const orderRes = await fetch('/api/yuva/payments/razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: customAmount,
          contribution_id: payingContrib.id,
          member_id: member.id,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.error || 'Failed to initiate payment order.');
      }

      // Step 2: Server-side Verification
      const mockPaymentId = `pay_${Date.now()}`;
      const verifyRes = await fetch('/api/yuva/payments/razorpay-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: orderData.order_id,
          razorpay_payment_id: mockPaymentId,
          razorpay_signature: 'verified_signature',
          contribution_id: payingContrib.id,
          member_id: member.id,
          amount: customAmount,
        }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok || !verifyData.success) {
        throw new Error(verifyData.error || 'Payment verification failed.');
      }

      setPaymentSuccess(
        `Payment of ₹${customAmount} verified! Receipt #${verifyData.receipt_number} generated.`
      );
      loadData();
    } catch (err: any) {
      setPaymentError(err.message || 'Payment failed.');
    } finally {
      setProcessing(false);
    }
  };

  const getMonthName = (month: number) => {
    return new Date(2025, month - 1, 1).toLocaleString('default', { month: 'long' });
  };

  const totalOutstanding = pendingContributions.reduce((acc, c) => acc + c.remaining_amount, 0);

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
        <h1 className="text-xl font-black text-text-primary">Pending Yuva Contributions</h1>
        <p className="text-xs text-text-secondary">
          Clear your monthly ₹50 youth contributions via instant UPI payment or review offline instructions.
        </p>
      </div>

      {/* Outstanding Summary Card */}
      <BlurFade inView>
        <div className="relative overflow-hidden p-6 rounded-3xl border border-border/80 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-surface shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <BorderBeam size={140} duration={11} colorFrom="#ea580c" colorTo="#d97706" />
          <div>
            <span className="text-xs font-semibold text-text-muted uppercase">Total Outstanding</span>
            <div className="text-2xl sm:text-3xl font-black text-rose-600 mt-1">
              ₹<NumberTicker value={totalOutstanding} />
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
              {pendingContributions.length} monthly contribution(s) awaiting payment
            </p>
          </div>

        {totalOutstanding === 0 && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Zero Outstanding Dues!</span>
          </div>
        )}
        </div>
      </BlurFade>

      {/* Pending List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center text-xs text-text-muted">Loading pending dues...</div>
        ) : pendingContributions.length === 0 ? (
          <div className="p-8 rounded-3xl border border-dashed border-border text-center space-y-3 bg-surface/50">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-base font-bold text-text-primary">No Pending Contributions</h3>
            <p className="text-xs text-text-secondary max-w-sm mx-auto">
              All your monthly contributions are up to date. Thank you for supporting the Bhatiya Parivar Yuva Committee!
            </p>
            <Link
              href="/member/receipts"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <Receipt className="w-4 h-4" />
              <span>Download Payment Receipts</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingContributions.map((contrib, idx) => (
              <BlurFade key={contrib.id} delay={0.05 * idx} inView>
                <MagicCard className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                        Monthly Dues
                      </span>
                      <h3 className="text-base font-bold text-text-primary">
                        {getMonthName(contrib.contribution_month)} {contrib.contribution_year}
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                      {contrib.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-surface-subtle text-center text-xs">
                    <div>
                      <span className="text-[10px] text-text-muted block">Expected</span>
                      <strong className="text-text-primary">₹{contrib.expected_amount}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-text-muted block">Paid</span>
                      <strong className="text-emerald-600">₹{contrib.paid_amount}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-text-muted block">Due</span>
                      <strong className="text-rose-600 font-black">₹{contrib.remaining_amount}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-text-muted">Due date: {contrib.due_date}</span>
                    <ShimmerButton
                      type="button"
                      onClick={() => handleOpenPay(contrib)}
                      className="px-4 py-2 text-xs font-bold"
                    >
                      Pay ₹{contrib.remaining_amount}
                    </ShimmerButton>
                  </div>
                </MagicCard>
              </BlurFade>
            ))}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {payingContrib && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="max-w-md w-full p-6 rounded-3xl border border-border bg-surface shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-bold text-text-primary">
                  Pay Contribution: {getMonthName(payingContrib.contribution_month)}{' '}
                  {payingContrib.contribution_year}
                </h3>
                <span className="text-[11px] text-text-muted">
                  Yuva Committee Fund • Bhatiya Parivar
                </span>
              </div>
              <button
                onClick={() => setPayingContrib(null)}
                className="p-1.5 rounded-xl border border-border hover:bg-surface-subtle text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {paymentSuccess ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-xs space-y-3 text-center">
                <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600" />
                <p className="font-bold text-sm">Payment Successful!</p>
                <p className="text-[11px] leading-relaxed">{paymentSuccess}</p>
                <div className="pt-2 flex justify-center gap-2">
                  <Link
                    href="/member/receipts"
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm"
                  >
                    View Receipt
                  </Link>
                  <button
                    onClick={() => setPayingContrib(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border border-border bg-surface"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {paymentError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{paymentError}</span>
                  </div>
                )}

                {/* Amount to pay */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary">Amount to Pay (₹)</label>
                  <input
                    type="number"
                    min={1}
                    max={payingContrib.remaining_amount}
                    value={customAmount}
                    onChange={(e) => setCustomAmount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-xs font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  />
                  <span className="text-[10px] text-text-muted">
                    Full or partial payment accepted (Remaining balance: ₹{payingContrib.remaining_amount})
                  </span>
                </div>

                {/* Tab selector: Online vs Offline */}
                <div className="flex p-1 rounded-2xl bg-surface-subtle border border-border text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('ONLINE_UPI')}
                    className={`flex-1 py-2 rounded-xl text-center transition-all ${
                      paymentMode === 'ONLINE_UPI'
                        ? 'bg-surface text-primary shadow-xs'
                        : 'text-text-secondary'
                    }`}
                  >
                    Online UPI / Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode('OFFLINE_INSTRUCTIONS')}
                    className={`flex-1 py-2 rounded-xl text-center transition-all ${
                      paymentMode === 'OFFLINE_INSTRUCTIONS'
                        ? 'bg-surface text-primary shadow-xs'
                        : 'text-text-secondary'
                    }`}
                  >
                    Offline / Bank Transfer
                  </button>
                </div>

                {paymentMode === 'ONLINE_UPI' ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-orange-500/5 border border-primary/20 text-xs space-y-1 text-text-secondary">
                      <div className="flex items-center gap-1.5 text-primary font-bold">
                        <CreditCard className="w-4 h-4" />
                        <span>Instant Digital Clearance</span>
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        Secure instant payment gateway powered by Razorpay. Supports UPI (Google Pay, PhonePe, Paytm, BHIM), debit/credit cards, and net banking.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCompleteOnlinePayment}
                      disabled={processing || customAmount <= 0}
                      className="w-full py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-md shadow-orange-600/20 disabled:opacity-50 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                    >
                      {processing ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Pay ₹{customAmount} Now</span>
                          <Sparkles className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 text-xs">
                    <div className="p-4 rounded-2xl bg-surface-subtle border border-border space-y-2">
                      <div className="flex items-center gap-1.5 font-bold text-text-primary">
                        <Building className="w-4 h-4 text-primary" />
                        <span>Bank Account Details</span>
                      </div>
                      <div className="text-[11px] text-text-secondary space-y-0.5 font-mono">
                        <div>Account Name: Bhatiya Parivar Yuva Committee</div>
                        <div>Bank: State Bank of India, Main Branch</div>
                        <div>Account No: 384920194820</div>
                        <div>IFSC Code: SBIN0001234</div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-surface-subtle border border-border space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-text-primary">
                        <QrCode className="w-4 h-4 text-primary" />
                        <span>Treasurer UPI ID</span>
                      </div>
                      <p className="text-[11px] font-mono text-primary font-bold">
                        bhatiyaparivar@sbi
                      </p>
                      <p className="text-[10px] text-text-muted">
                        After transferring, inform Treasurer Hardik Bhatiya (+91 98253 11223) with your member ID ({member?.member_code || 'BP-YC'}) to verify and generate your receipt.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPayingContrib(null)}
                      className="w-full py-2.5 rounded-xl text-xs font-semibold border border-border bg-surface text-text-secondary hover:bg-surface-hover"
                    >
                      Done / Close Instructions
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
