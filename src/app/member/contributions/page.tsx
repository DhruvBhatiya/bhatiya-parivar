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
  Filter,
} from 'lucide-react';
import { MonthlyContribution } from '@/types/yuva';
import { BlurFade } from '@/components/magicui/blur-fade';

export default function MemberContributionsPage() {
  const [contributions, setContributions] = useState<MonthlyContribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterYear, setFilterYear] = useState<number>(2025);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  useEffect(() => {
    setFilterYear(new Date().getFullYear());
    async function loadData() {
      try {
        const authRes = await fetch('/api/yuva/auth');
        const authData = await authRes.json();
        if (authData.member) {
          const res = await fetch(`/api/yuva/contributions?member_id=${authData.member.id}`);
          const data = await res.json();
          if (data.contributions) {
            setContributions(data.contributions);
          }
        }
      } catch (err) {
        console.error('Failed to load contributions', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredContributions = contributions.filter((c) => {
    const matchYear = c.contribution_year === filterYear;
    const matchStatus = filterStatus === 'ALL' || c.status === filterStatus;
    return matchYear && matchStatus;
  });

  const getMonthName = (month: number) => {
    return new Date(2025, month - 1, 1).toLocaleString('default', { month: 'long' });
  };

  return (
    <div className="space-y-6">
      <BlurFade inView>
        <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
          <h1 className="text-xl font-black text-text-primary">My Monthly Contributions</h1>
          <p className="text-xs text-text-secondary">
            Track your ₹50 monthly contribution dues and payment verification status.
          </p>
        </div>
      </BlurFade>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-text-muted" />
          <span className="font-semibold text-text-secondary">Filter Year:</span>
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(Number(e.target.value))}
            className="px-3 py-1.5 rounded-xl border border-border bg-surface-subtle font-bold text-text-primary"
          >
            <option value={2026}>2026</option>
            <option value={2025}>2025</option>
            <option value={2024}>2024</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-semibold text-text-secondary">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
          >
            <option value="ALL">All Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-text-muted">Loading records...</div>
        ) : filteredContributions.length === 0 ? (
          <div className="py-16 text-center text-xs text-text-muted">
            No contribution records found for {filterYear}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50 text-text-muted uppercase text-[10px]">
                  <th className="p-4 font-semibold">Month & Year</th>
                  <th className="p-4 font-semibold">Expected</th>
                  <th className="p-4 font-semibold">Paid</th>
                  <th className="p-4 font-semibold">Remaining</th>
                  <th className="p-4 font-semibold">Due Date</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredContributions.map((contrib) => {
                  const isPaid = contrib.status === 'PAID';
                  return (
                    <tr key={contrib.id} className="hover:bg-surface-subtle/40 transition-colors">
                      <td className="p-4 font-bold text-text-primary">
                        {getMonthName(contrib.contribution_month)} {contrib.contribution_year}
                      </td>
                      <td className="p-4 text-text-secondary">₹{contrib.expected_amount}</td>
                      <td className="p-4 font-bold text-emerald-600">₹{contrib.paid_amount}</td>
                      <td className="p-4 font-bold text-rose-600">₹{contrib.remaining_amount}</td>
                      <td className="p-4 text-text-muted">{contrib.due_date}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            isPaid
                              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                          }`}
                        >
                          {contrib.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {isPaid ? (
                          <Link
                            href="/member/receipts"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </Link>
                        ) : (
                          <Link
                            href="/member/pending-payments"
                            className="px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-primary hover:bg-primary-hover shadow-xs"
                          >
                            Pay Now
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

