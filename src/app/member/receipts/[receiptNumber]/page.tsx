'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Printer,
  ArrowLeft,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Building,
  User,
  Hash,
} from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import { PaymentTransaction } from '@/types/yuva';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { ShimmerButton } from '@/components/magicui/shimmer-button';

export default function ReceiptDetailPage() {
  return (
    <React.Suspense fallback={<div className="py-20 text-center text-xs text-text-muted">Loading receipt...</div>}>
      <ReceiptDetailInner />
    </React.Suspense>
  );
}

function ReceiptDetailInner() {
  const params = useParams();
  const receiptNumber = params?.receiptNumber as string;
  const [transaction, setTransaction] = useState<PaymentTransaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReceipt() {
      if (!receiptNumber) return;
      try {
        const res = await fetch(`/api/yuva/payments?receipt_number=${receiptNumber}`);
        const data = await res.json();
        if (data.transaction) {
          setTransaction(data.transaction);
        } else {
          setError('Receipt not found');
        }
      } catch {
        setError('Failed to fetch receipt');
      } finally {
        setLoading(false);
      }
    }
    loadReceipt();
  }, [receiptNumber]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-text-muted">Loading official receipt...</div>;
  }

  if (error || !transaction) {
    return (
      <div className="py-16 text-center space-y-3">
        <p className="text-sm font-bold text-rose-600">{error || 'Receipt not found'}</p>
        <Link href="/member/receipts" className="text-xs font-semibold text-primary hover:underline">
          Return to Receipts
        </Link>
      </div>
    );
  }

  const contrib = transaction.contribution;
  const member = transaction.member;
  const monthName = contrib
    ? new Date(2025, contrib.contribution_month - 1, 1).toLocaleString('default', { month: 'long' })
    : 'Contribution';

  return (
    <div className="space-y-6">
      {/* Top action bar (hidden during print) */}
      <div className="print:hidden flex items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-surface shadow-xs">
        <Link
          href="/member/receipts"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Receipts</span>
        </Link>

        <ShimmerButton
          type="button"
          onClick={handlePrint}
          className="gap-2 px-5 py-2.5 text-xs font-bold"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save as PDF</span>
        </ShimmerButton>
      </div>

      {/* Official Receipt Card / Printable Document */}
      <BlurFade inView>
      <div
        id="printable-receipt"
        className="relative overflow-hidden max-w-2xl mx-auto p-8 sm:p-12 rounded-3xl border border-border bg-surface shadow-lg space-y-8 print:border-none print:shadow-none print:p-0 print:m-0"
      >
        <div className="print:hidden">
          <BorderBeam size={160} duration={12} colorFrom="#10b981" colorTo="#ea580c" />
        </div>
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-primary/20 pb-6">
          <div className="space-y-1">
            <BhatiyaLogo size="lg" variant="full" />
            <p className="text-xs font-bold text-primary mt-1">BHATIYA PARIVAR YUVA COMMITTEE</p>
            <p className="text-[11px] text-text-secondary">
              Community Welfare, Youth Empowerment & Culture
            </p>
          </div>

          <div className="text-right space-y-1">
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 inline-block">
              Official Receipt
            </span>
            <div className="text-xs font-mono font-bold text-text-primary pt-1">
              Receipt: {transaction.receipt_number}
            </div>
            <div className="text-[11px] text-text-muted">
              Date: {new Date(transaction.payment_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Member Details */}
        <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-surface-subtle border border-border text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase text-text-muted block">Received From:</span>
            <div className="font-bold text-text-primary text-sm mt-0.5">{member?.full_name || 'Yuva Member'}</div>
            <div className="text-text-secondary text-[11px]">Member ID: {member?.member_code}</div>
            <div className="text-text-muted text-[11px]">{member?.designation?.name || 'Committee Member'}</div>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold uppercase text-text-muted block">Payment Mode:</span>
            <div className="font-bold text-text-primary mt-0.5">{transaction.payment_mode.replace('_', ' ')}</div>
            <div className="text-text-secondary text-[11px] font-mono">Ref: {transaction.payment_reference || 'N/A'}</div>
            <div className="text-emerald-600 font-bold text-[11px] flex items-center justify-end gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Status: Verified & Cleared</span>
            </div>
          </div>
        </div>

        {/* Payment Line Item Table */}
        <div className="border border-border rounded-2xl overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-surface-subtle text-text-muted uppercase text-[10px] border-b border-border">
                <th className="p-3.5 font-semibold">Description</th>
                <th className="p-3.5 font-semibold">Period</th>
                <th className="p-3.5 font-semibold text-right">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="p-3.5 font-bold text-text-primary">
                  Yuva Committee Monthly Contribution
                </td>
                <td className="p-3.5 text-text-secondary">
                  {contrib ? `${monthName} ${contrib.contribution_year}` : 'Monthly Dues'}
                </td>
                <td className="p-3.5 font-black text-right text-text-primary">
                  ₹{transaction.amount.toFixed(2)}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-surface-subtle/80 font-bold border-t border-border">
                <td colSpan={2} className="p-3.5 text-text-primary">
                  Total Amount Received
                </td>
                <td className="p-3.5 text-right font-black text-emerald-600 text-sm">
                  ₹{transaction.amount.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Amount in words */}
        <div className="p-3.5 rounded-xl bg-surface-subtle border border-border text-xs text-text-secondary">
          <span className="font-bold text-text-primary">Amount in Words: </span>
          <span>Rupees Fifty Only (INR ₹50.00)</span>
        </div>

        {/* Signatures & Verification Stamp */}
        <div className="pt-8 border-t border-border flex items-end justify-between text-xs">
          <div className="space-y-1">
            <div className="w-20 h-10 border border-dashed border-emerald-500/40 rounded-lg flex items-center justify-center text-[10px] font-bold text-emerald-600 bg-emerald-500/5">
              DIGITALLY VERIFIED
            </div>
            <p className="text-[10px] text-text-muted">
              Transaction ID: {transaction.transaction_number}
            </p>
          </div>

          <div className="text-right space-y-1">
            <div className="font-bold text-text-primary">
              {transaction.verified_by || 'Hardik Bhatiya'}
            </div>
            <div className="text-[11px] text-text-secondary">Treasurer, Yuva Committee</div>
            <div className="text-[10px] text-text-muted">Bhatiya Parivar Trust</div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-[10px] text-center text-text-muted border-t border-border pt-4">
          This is an official computer-generated receipt issued by Bhatiya Parivar Yuva Committee. For queries, contact treasurer@bhatiyaparivar.com.
        </div>
      </div>
      </BlurFade>
    </div>
  );
}

