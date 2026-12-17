'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Wallet,
  TrendingUp,
  Receipt,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Sparkles,
  Download,
  Clock,
  X,
  CreditCard,
  Building,
} from 'lucide-react';
import { MonthlyContribution, MemberProfile } from '@/types/yuva';
import { useToast } from '@/components/Toast';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { BorderBeam } from '@/components/magicui/border-beam';
import { BlurFade } from '@/components/magicui/blur-fade';

export default function ContributionDashboardTab() {
  const { showToast } = useToast();
  const [contributions, setContributions] = useState<MonthlyContribution[]>([]);
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Month & Year selector
  const [selectedMonth, setSelectedMonth] = useState<number>(2);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Generate Dues state
  const [generatingDues, setGeneratingDues] = useState(false);

  // Offline Payment Modal
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [selectedContribution, setSelectedContribution] = useState<MonthlyContribution | null>(null);
  const [offlineAmount, setOfflineAmount] = useState<number>(50);
  const [offlineMode, setOfflineMode] = useState('OFFLINE_CASH');
  const [offlineRef, setOfflineRef] = useState('');
  const [offlineNotes, setOfflineNotes] = useState('');
  const [recordingPayment, setRecordingPayment] = useState(false);

  useEffect(() => {
    const d = new Date();
    setSelectedMonth(d.getMonth() + 1);
    setSelectedYear(d.getFullYear());
  }, []);

  useEffect(() => {
    loadAllData();
  }, [selectedMonth, selectedYear]);

  async function loadAllData() {
    setLoading(true);
    try {
      const [contribRes, statsRes, membersRes] = await Promise.all([
        fetch(`/api/yuva/contributions?month=${selectedMonth}&year=${selectedYear}`),
        fetch(`/api/yuva/stats?year=${selectedYear}`),
        fetch('/api/yuva/members?admin=true'),
      ]);

      const contribData = await contribRes.json();
      const statsData = await statsRes.json();
      const membersData = await membersRes.json();

      if (contribData.contributions) setContributions(contribData.contributions);
      if (statsData.summary) setSummary(statsData.summary);
      if (membersData.members) setMembers(membersData.members);
    } catch {
      showToast('Error loading financial dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleGenerateDues = async () => {
    if (
      !confirm(
        `Generate ₹50 dues for active members for ${selectedMonth}/${selectedYear}? Existing dues will be safely preserved.`
      )
    )
      return;

    setGeneratingDues(true);
    try {
      const res = await fetch('/api/yuva/contributions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: selectedMonth, year: selectedYear }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message, 'success');
        loadAllData();
      } else {
        showToast(data.error || 'Failed to generate dues', 'error');
      }
    } catch {
      showToast('Network error generating dues', 'error');
    } finally {
      setGeneratingDues(false);
    }
  };

  const handleOpenOfflineModal = (contrib: MonthlyContribution) => {
    setSelectedContribution(contrib);
    setOfflineAmount(contrib.remaining_amount);
    setOfflineRef('');
    setOfflineNotes('');
    setShowOfflineModal(true);
  };

  const handleRecordOfflinePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContribution) return;

    setRecordingPayment(true);
    try {
      const res = await fetch('/api/yuva/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: selectedContribution.member_id,
          contribution_id: selectedContribution.id,
          amount: Number(offlineAmount),
          payment_mode: offlineMode,
          payment_reference: offlineRef,
          notes: offlineNotes,
          recorded_by: 'Committee Admin',
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message, 'success');
        setShowOfflineModal(false);
        loadAllData();
      } else {
        showToast(data.error || 'Failed to record payment', 'error');
      }
    } catch {
      showToast('Network error recording payment', 'error');
    } finally {
      setRecordingPayment(false);
    }
  };

  const filteredList = useMemo(() => {
    return contributions.filter((c) => {
      const memberName = c.member?.full_name || '';
      const memberCode = c.member?.member_code || '';
      const matchSearch =
        memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        memberCode.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [contributions, searchQuery, statusFilter]);

  const monthName = new Date(2025, selectedMonth - 1, 1).toLocaleString('default', { month: 'long' });

  // Period totals
  const periodExpected = contributions.reduce((acc, c) => acc + c.expected_amount, 0);
  const periodCollected = contributions.reduce((acc, c) => acc + c.paid_amount, 0);
  const periodPending = contributions.reduce((acc, c) => acc + c.remaining_amount, 0);

  return (
    <div className="space-y-6">
      {/* Financial Health Summary Cards */}
      <BlurFade inView>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-text-muted uppercase">Expected ({monthName})</span>
          <div className="text-xl font-black text-text-primary">₹<NumberTicker value={periodExpected} /></div>
          <span className="text-[10px] text-text-secondary">{contributions.length} members</span>
        </div>

        <div className="p-4 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-text-muted uppercase">Collected ({monthName})</span>
          <div className="text-xl font-black text-emerald-600">₹<NumberTicker value={periodCollected} /></div>
          <span className="text-[10px] text-emerald-600">Verified received</span>
        </div>

        <div className="p-4 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-text-muted uppercase">Pending ({monthName})</span>
          <div className="text-xl font-black text-rose-600">₹<NumberTicker value={periodPending} /></div>
          <span className="text-[10px] text-rose-600">Awaiting dues</span>
        </div>

        <div className="p-4 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-text-muted uppercase">Yearly Collected</span>
          <div className="text-xl font-black text-emerald-700">₹<NumberTicker value={summary?.totalCollected || 0} /></div>
          <span className="text-[10px] text-text-secondary">Year {selectedYear}</span>
        </div>

        <div className="p-4 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-text-muted uppercase">Approved Expenses</span>
          <div className="text-xl font-black text-rose-700">₹<NumberTicker value={summary?.totalExpenses || 0} /></div>
          <span className="text-[10px] text-text-secondary">Audited social costs</span>
        </div>

        <div className="relative overflow-hidden p-4 rounded-3xl border border-primary/30 bg-surface shadow-xs space-y-1">
          <BorderBeam size={80} duration={8} colorFrom="#10b981" colorTo="#ea580c" />
          <span className="text-[10px] font-bold text-text-muted uppercase">Available Balance</span>
          <div className="text-xl font-black text-primary">₹<NumberTicker value={summary?.availableBalance || 0} /></div>
          <span className="text-[10px] text-emerald-600 font-bold">Ledger Balance</span>
        </div>
      </div>
      </BlurFade>

      {/* Control Bar: Month/Year selector & Action buttons */}
      <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1.5 text-xs font-bold text-text-secondary">
              <Calendar className="w-4 h-4 text-primary" />
              <span>Period:</span>
            </div>

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs font-bold text-text-primary"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                <option key={m} value={m}>
                  {new Date(2025, m - 1, 1).toLocaleString('default', { month: 'long' })}
                </option>
              ))}
            </select>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs font-bold text-text-primary"
            >
              <option value={2026}>2026</option>
              <option value={2025}>2025</option>
              <option value={2024}>2024</option>
            </select>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={handleGenerateDues}
              disabled={generatingDues}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs transition-all disabled:opacity-50"
            >
              {generatingDues ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate ₹50 Dues ({monthName})</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-border">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search by member name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
            >
              <option value="ALL">All Payment Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="PARTIALLY_PAID">Partially Paid</option>
            </select>
          </div>
        </div>
      </div>

      {/* Monthly Contribution Table */}
      <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-text-muted">Loading contribution records...</div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center text-xs text-text-muted space-y-3">
            <p>No dues generated for {monthName} {selectedYear} yet.</p>
            <button
              onClick={handleGenerateDues}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs"
            >
              Generate ₹50 Dues Now
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50 text-text-muted uppercase text-[10px]">
                  <th className="p-4 font-semibold">Member</th>
                  <th className="p-4 font-semibold">Designation</th>
                  <th className="p-4 font-semibold">Expected</th>
                  <th className="p-4 font-semibold">Paid</th>
                  <th className="p-4 font-semibold">Remaining</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredList.map((contrib) => {
                  const isPaid = contrib.status === 'PAID';
                  return (
                    <tr key={contrib.id} className="hover:bg-surface-subtle/40 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-2xl overflow-hidden border border-border bg-surface-subtle shrink-0">
                            <img
                              src={
                                contrib.member?.profile_image ||
                                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
                              }
                              alt={contrib.member?.full_name || 'Member'}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-text-primary">
                              {contrib.member?.full_name || 'Member'}
                            </div>
                            <span className="font-mono text-[10px] text-primary font-bold">
                              {contrib.member?.member_code}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 text-text-secondary">
                        {contrib.member?.designation?.name || 'Executive Member'}
                      </td>

                      <td className="p-4 text-text-secondary font-semibold">₹{contrib.expected_amount}</td>
                      <td className="p-4 font-bold text-emerald-600">₹{contrib.paid_amount}</td>
                      <td className="p-4 font-bold text-rose-600">₹{contrib.remaining_amount}</td>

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
                          <span className="text-[11px] text-emerald-600 font-bold flex items-center justify-end gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleOpenOfflineModal(contrib)}
                            className="px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-primary hover:bg-primary-hover shadow-xs transition-transform hover:scale-105"
                          >
                            Record Offline Payment
                          </button>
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

      {/* Record Offline Payment Modal */}
      {showOfflineModal && selectedContribution && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-md w-full p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-2xl space-y-5 animate-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-bold text-text-primary">Record Offline Payment</h3>
                <span className="text-[11px] text-text-muted">
                  Member: {selectedContribution.member?.full_name} ({selectedContribution.member?.member_code})
                </span>
              </div>
              <button
                onClick={() => setShowOfflineModal(false)}
                className="p-1.5 rounded-xl border border-border text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordOfflinePayment} className="space-y-4">
              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Amount Received (₹) *</label>
                <input
                  type="number"
                  min={1}
                  max={selectedContribution.remaining_amount}
                  required
                  value={offlineAmount}
                  onChange={(e) => setOfflineAmount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                />
                <span className="text-[10px] text-text-muted">
                  Remaining dues balance: ₹{selectedContribution.remaining_amount}
                </span>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Payment Method *</label>
                <select
                  value={offlineMode}
                  onChange={(e) => setOfflineMode(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                >
                  <option value="OFFLINE_CASH">Cash in Hand (Treasurer)</option>
                  <option value="OFFLINE_BANK_TRANSFER">Direct Bank Transfer (NEFT/IMPS)</option>
                  <option value="OFFLINE_UPI">Direct UPI to Treasurer</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Transaction Reference / UTR (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. UPI/123456789 or Bank Ref"
                  value={offlineRef}
                  onChange={(e) => setOfflineRef(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Treasurer Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Received during monthly meet..."
                  value={offlineNotes}
                  onChange={(e) => setOfflineNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-[11px] leading-relaxed">
                Recording will automatically verify the payment, calculate any partial balances, generate an official receipt number, and notify the member.
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowOfflineModal(false)}
                  className="px-4 py-2 rounded-xl font-semibold border border-border bg-surface hover:bg-surface-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recordingPayment}
                  className="px-5 py-2 rounded-xl font-bold text-white bg-primary hover:bg-primary-hover shadow-xs transition-all disabled:opacity-50"
                >
                  {recordingPayment ? 'Verifying...' : 'Confirm & Generate Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

