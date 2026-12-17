'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Wallet,
  Clock,
  CheckCircle2,
  AlertCircle,
  Receipt,
  ArrowRight,
  TrendingUp,
  Calendar,
  Sparkles,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { MemberProfile, MonthlyContribution, PaymentTransaction } from '@/types/yuva';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { MagicCard } from '@/components/magicui/magic-card';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { ShimmerLink } from '@/components/magicui/shimmer-button';

export default function MemberDashboardPage() {
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [contributions, setContributions] = useState<MonthlyContribution[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [currentPeriod, setCurrentPeriod] = useState({ month: 2, year: 2025 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const d = new Date();
    setCurrentPeriod({ month: d.getMonth() + 1, year: d.getFullYear() });

    async function loadData() {
      try {
        const authRes = await fetch('/api/yuva/auth');
        const authData = await authRes.json();
        if (authData.member) {
          setMember(authData.member);

          // Load contributions for this member
          const contribRes = await fetch(`/api/yuva/contributions?member_id=${authData.member.id}`);
          const contribData = await contribRes.json();
          if (contribData.contributions) {
            setContributions(contribData.contributions);
          }

          // Load transactions
          const txnRes = await fetch(`/api/yuva/payments?member_id=${authData.member.id}`);
          const txnData = await txnRes.json();
          if (txnData.transactions) {
            setTransactions(txnData.transactions);
          }
        }
      } catch (err) {
        console.error('Failed to load member dashboard', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-text-muted">
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-2" />
        Loading your personal dashboard...
      </div>
    );
  }

  const currentMonth = currentPeriod.month;
  const currentYear = currentPeriod.year;
  const currentMonthContrib = contributions.find(
    (c) => c.contribution_month === currentMonth && c.contribution_year === currentYear
  );

  const pendingContributions = contributions.filter(
    (c) => c.status === 'PENDING' || c.status === 'PARTIALLY_PAID' || c.status === 'OVERDUE'
  );

  const totalPaid = contributions.reduce((acc, c) => acc + c.paid_amount, 0);
  const totalPending = pendingContributions.reduce((acc, c) => acc + c.remaining_amount, 0);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <BlurFade inView>
        <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl border border-border/80 bg-gradient-to-br from-[#FAF8F2] via-white to-[#E8EDF3]/50 dark:from-[#112238] dark:via-[#142B4A] dark:to-[#0A1524] shadow-xs space-y-3">
          <BorderBeam size={160} duration={11} colorFrom="#142B4A" colorTo="#D4A84F" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Bhatiya Parivar Yuva Portal
              </span>
              <h1 className="text-xl sm:text-3xl font-black text-text-primary">
                Welcome, {member?.full_name || 'Member'}!
              </h1>
              <p className="text-xs text-text-secondary">
                Track your ₹50 monthly contributions, clear pending payments, and access verified digital receipts.
              </p>
            </div>

            {totalPending > 0 ? (
              <ShimmerLink
                href="/member/pending-payments"
                className="gap-2 text-xs font-bold shrink-0 px-5 py-2.5"
              >
                <Wallet className="w-4 h-4" />
                <span>Pay Pending (₹{totalPending})</span>
              </ShimmerLink>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                <span>All Contributions Up-to-Date!</span>
              </div>
            )}
          </div>
        </div>
      </BlurFade>

      {/* KPI Stats Cards */}
      <BlurFade delay={0.08} inView>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1.5">
            <span className="text-xs font-semibold text-text-muted uppercase">This Month</span>
            <div className="text-xl sm:text-2xl font-black text-text-primary">
              {currentMonthContrib ? (
                currentMonthContrib.status === 'PAID' ? (
                  <span className="text-emerald-600">Paid ₹<NumberTicker value={currentMonthContrib.paid_amount} /></span>
                ) : (
                  <span className="text-amber-600">Pending ₹<NumberTicker value={currentMonthContrib.remaining_amount} /></span>
                )
              ) : (
                <span className="text-text-muted">Not Generated</span>
              )}
            </div>
            <span className="text-[11px] text-text-secondary block">
              Due by {currentMonthContrib?.due_date || '10th of month'}
            </span>
          </div>

          <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1.5">
            <span className="text-xs font-semibold text-text-muted uppercase">Total Paid</span>
            <div className="text-xl sm:text-2xl font-black text-emerald-600">₹<NumberTicker value={totalPaid} /></div>
            <span className="text-[11px] text-text-secondary block">Lifetime verified dues</span>
          </div>

          <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1.5">
            <span className="text-xs font-semibold text-text-muted uppercase">Pending Total</span>
            <div className="text-xl sm:text-2xl font-black text-rose-600">₹<NumberTicker value={totalPending} /></div>
            <span className="text-[11px] text-text-secondary block">
              {pendingContributions.length} month(s) pending
            </span>
          </div>

          <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1.5">
            <span className="text-xs font-semibold text-text-muted uppercase">Digital Receipts</span>
            <div className="text-xl sm:text-2xl font-black text-primary"><NumberTicker value={transactions.length} /></div>
            <span className="text-[11px] text-text-secondary block">
              <Link href="/member/receipts" className="text-primary hover:underline font-semibold">
                View all receipts
              </Link>
            </span>
          </div>
        </div>
      </BlurFade>

      {/* Quick Access Action Shortcuts */}
      <BlurFade delay={0.14} inView>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MagicCard>
            <Link
              href="/member/pending-payments"
              className="p-5 flex items-center justify-between group h-full"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">
                    Pending Payments
                  </h3>
                  <p className="text-[11px] text-text-secondary">
                    {pendingContributions.length} month(s) outstanding
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
            </Link>
          </MagicCard>

          <MagicCard>
            <Link
              href="/member/receipts"
              className="p-5 flex items-center justify-between group h-full"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">
                    Payment Receipts
                  </h3>
                  <p className="text-[11px] text-text-secondary">Download PDF statements</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
            </Link>
          </MagicCard>

          <MagicCard>
            <Link
              href="/member/profile"
              className="p-5 flex items-center justify-between group h-full"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">
                    Profile & Bio
                  </h3>
                  <p className="text-[11px] text-text-secondary">Update mobile, photo & bio</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
            </Link>
          </MagicCard>
        </div>
      </BlurFade>

      {/* Recent Transactions List */}
      <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-text-primary">Recent Verified Transactions</h2>
            <p className="text-xs text-text-secondary">Your latest payments recorded by the committee.</p>
          </div>
          <Link
            href="/member/payment-history"
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-8 text-xs text-text-muted">
            No transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border text-text-muted uppercase text-[10px]">
                  <th className="pb-3 font-semibold">Receipt #</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Mode</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {transactions.slice(0, 5).map((txn) => (
                  <tr key={txn.id} className="hover:bg-surface-subtle/50 transition-colors">
                    <td className="py-3 font-mono font-bold text-primary">{txn.receipt_number}</td>
                    <td className="py-3 font-bold text-emerald-600">₹{txn.amount}</td>
                    <td className="py-3 text-text-secondary">{txn.payment_mode.replace('_', ' ')}</td>
                    <td className="py-3 text-text-muted">{new Date(txn.payment_date).toLocaleDateString()}</td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/member/receipts/${txn.receipt_number}`}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                      >
                        Receipt
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Announcements */}
      <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-3">
        <h2 className="text-base font-bold text-text-primary">Latest Committee Announcements</h2>
        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-2xl bg-surface-subtle border border-border space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-text-primary">Upcoming Bhatiya Premier League 2025</span>
              <span className="text-[10px] text-text-muted">General Notice</span>
            </div>
            <p className="text-text-secondary leading-relaxed">
              Yuva Committee cricket tournament team registrations will open shortly. All active members who have cleared dues are eligible for team selection.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-surface-subtle border border-border space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-text-primary">Monthly Review Meeting Scheduled</span>
              <span className="text-[10px] text-text-muted">1st Sunday</span>
            </div>
            <p className="text-text-secondary leading-relaxed">
              Youth leaders will review monthly contributions, event expenses, and social outreach plans.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

