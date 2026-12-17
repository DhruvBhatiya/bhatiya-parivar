'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  History,
  Receipt,
  CheckCircle2,
  Download,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { PaymentTransaction } from '@/types/yuva';
import { BlurFade } from '@/components/magicui/blur-fade';

export default function MemberPaymentHistoryPage() {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTransactions() {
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
        console.error('Failed to load transaction history', err);
      } finally {
        setLoading(false);
      }
    }
    loadTransactions();
  }, []);

  return (
    <div className="space-y-6">
      <BlurFade inView>
        <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
          <h1 className="text-xl font-black text-text-primary">Payment History & Ledger</h1>
          <p className="text-xs text-text-secondary">
            Complete log of all verified contribution payments and generated receipt numbers.
          </p>
        </div>
      </BlurFade>

      <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-text-muted">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="py-16 text-center text-xs text-text-muted">
            No payment transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50 text-text-muted uppercase text-[10px]">
                  <th className="p-4 font-semibold">Receipt #</th>
                  <th className="p-4 font-semibold">Transaction ID</th>
                  <th className="p-4 font-semibold">Amount</th>
                  <th className="p-4 font-semibold">Payment Mode</th>
                  <th className="p-4 font-semibold">Payment Date</th>
                  <th className="p-4 font-semibold">Verified By</th>
                  <th className="p-4 font-semibold text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {transactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-surface-subtle/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-primary">{txn.receipt_number}</td>
                    <td className="p-4 font-mono text-text-muted text-[11px]">{txn.transaction_number}</td>
                    <td className="p-4 font-bold text-emerald-600">₹{txn.amount}</td>
                    <td className="p-4 text-text-secondary">{txn.payment_mode.replace('_', ' ')}</td>
                    <td className="p-4 text-text-muted">
                      {new Date(txn.payment_date).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-text-secondary text-[11px]">
                      {txn.verified_by || 'Committee Treasurer'}
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/member/receipts/${txn.receipt_number}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>View / Print</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

