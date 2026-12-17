'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Receipt,
  Download,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { PaymentTransaction } from '@/types/yuva';
import { BlurFade } from '@/components/magicui/blur-fade';
import { MagicCard } from '@/components/magicui/magic-card';

export default function MemberReceiptsPage() {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReceipts() {
      try {
        const authRes = await fetch('/api/yuva/auth');
        const authData = await authRes.json();
        if (authData.member) {
          const res = await fetch(`/api/yuva/payments?member_id=${authData.member.id}`);
          const data = await res.json();
          if (data.transactions) {
            setTransactions(data.transactions);
          }
        }
      } catch (err) {
        console.error('Failed to load receipts', err);
      } finally {
        setLoading(false);
      }
    }
    loadReceipts();
  }, []);

  return (
    <div className="space-y-6">
      <BlurFade inView>
        <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
          <h1 className="text-xl font-black text-text-primary">Digital Contribution Receipts</h1>
          <p className="text-xs text-text-secondary">
            Download, save as PDF, or print official payment receipts with unique receipt numbers and committee verification.
          </p>
        </div>
      </BlurFade>

      {loading ? (
        <div className="py-16 text-center text-xs text-text-muted">Loading receipts...</div>
      ) : transactions.length === 0 ? (
        <div className="p-8 rounded-3xl border border-dashed border-border text-center space-y-3 bg-surface/50">
          <Receipt className="w-10 h-10 text-text-muted mx-auto" />
          <h3 className="text-base font-bold text-text-primary">No Receipts Available Yet</h3>
          <p className="text-xs text-text-secondary max-w-sm mx-auto">
            Once your monthly contributions are verified, official numbered digital receipts will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {transactions.map((txn, idx) => (
            <BlurFade key={txn.id} delay={0.04 * idx} inView>
              <MagicCard className="p-6 h-full flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                      Receipt Number
                    </span>
                    <h3 className="text-sm font-mono font-bold text-primary">{txn.receipt_number}</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Verified</span>
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-text-secondary">
                    <span>Amount Paid:</span>
                    <strong className="text-emerald-600 font-black">₹{txn.amount}</strong>
                  </div>
                  <div className="flex justify-between text-text-secondary">
                    <span>Payment Mode:</span>
                    <span>{txn.payment_mode.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between text-text-secondary">
                    <span>Payment Date:</span>
                    <span>{new Date(txn.payment_date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-text-secondary">
                    <span>Transaction Ref:</span>
                    <span className="font-mono text-[11px] text-text-muted">{txn.payment_reference || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between">
                <span className="text-[11px] text-text-muted">Verified by {txn.verified_by || 'Treasurer'}</span>
                <Link
                  href={`/member/receipts/${txn.receipt_number}`}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs flex items-center gap-1.5 transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>View / Print PDF</span>
                </Link>
              </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      )}
    </div>
  );
}

