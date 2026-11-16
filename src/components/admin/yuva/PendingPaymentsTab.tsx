'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  Send,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Bell,
  Mail,
  Phone,
  MessageSquare,
  Users,
  CheckSquare,
  Square,
  X,
  Sparkles,
} from 'lucide-react';
import { MonthlyContribution, ReminderLog } from '@/types/yuva';
import { useToast } from '@/components/Toast';

interface PendingGroup {
  member_id: string;
  member_name: string;
  member_code: string;
  profile_image?: string;
  mobile: string;
  designation?: string;
  pendingMonthsCount: number;
  totalPendingAmount: number;
  pendingContributions: MonthlyContribution[];
}

export default function PendingPaymentsTab() {
  const { showToast } = useToast();
  const [pendingList, setPendingList] = useState<MonthlyContribution[]>([]);
  const [reminderLogs, setReminderLogs] = useState<ReminderLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Bulk selection
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);

  // Send Reminder Modal
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderChannel, setReminderChannel] = useState<'WEBSITE' | 'WHATSAPP' | 'EMAIL'>('WEBSITE');
  const [customMessage, setCustomMessage] = useState(
    'Hello [Member Name], your Yuva Committee monthly contribution of ₹50 is pending. Please complete your contribution at your earliest convenience. Thank you for supporting Bhatiya Parivar.'
  );
  const [sendingReminder, setSendingReminder] = useState(false);

  useEffect(() => {
    loadPendingData();
  }, []);

  async function loadPendingData() {
    setLoading(true);
    try {
      const [contribRes, remRes] = await Promise.all([
        fetch('/api/yuva/contributions?status=PENDING'),
        fetch('/api/yuva/reminders'),
      ]);
      const contribData = await contribRes.json();
      const remData = await remRes.json();

      if (contribData.contributions) setPendingList(contribData.contributions);
      if (remData.reminders) setReminderLogs(remData.reminders);
    } catch {
      showToast('Error loading pending dues data', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Group pending dues by member
  const memberGroups = useMemo<PendingGroup[]>(() => {
    const map = new Map<string, PendingGroup>();

    pendingList.forEach((c) => {
      const existing = map.get(c.member_id);
      if (existing) {
        existing.pendingMonthsCount += 1;
        existing.totalPendingAmount += c.remaining_amount;
        existing.pendingContributions.push(c);
      } else {
        map.set(c.member_id, {
          member_id: c.member_id,
          member_name: c.member?.full_name || 'Member',
          member_code: c.member?.member_code || 'BP-YC',
          profile_image: c.member?.profile_image,
          mobile: c.member?.mobile || '',
          designation: c.member?.designation?.name || 'Executive Member',
          pendingMonthsCount: 1,
          totalPendingAmount: c.remaining_amount,
          pendingContributions: [c],
        });
      }
    });

    return Array.from(map.values());
  }, [pendingList]);

  // Filtered members
  const filteredGroups = useMemo(() => {
    return memberGroups.filter((g) => {
      return (
        g.member_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.member_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.mobile.includes(searchQuery)
      );
    });
  }, [memberGroups, searchQuery]);

  // Toggle selection
  const handleToggleSelect = (memberId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const handleSelectAll = () => {
    if (selectedMemberIds.length === filteredGroups.length) {
      setSelectedMemberIds([]);
    } else {
      setSelectedMemberIds(filteredGroups.map((g) => g.member_id));
    }
  };

  const handleSendReminder = async () => {
    if (selectedMemberIds.length === 0) {
      showToast('Please select at least one member', 'warning');
      return;
    }

    setSendingReminder(true);
    try {
      // Find all target contribution items
      const items: { member_id: string; contribution_id: string }[] = [];
      selectedMemberIds.forEach((mId) => {
        const group = memberGroups.find((g) => g.member_id === mId);
        if (group && group.pendingContributions.length > 0) {
          items.push({
            member_id: mId,
            contribution_id: group.pendingContributions[0].id,
          });
        }
      });

      const res = await fetch('/api/yuva/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          channel: reminderChannel,
          message: customMessage,
          sent_by: 'Committee Admin',
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message, 'success');
        setShowReminderModal(false);
        setSelectedMemberIds([]);
        loadPendingData();
      } else {
        showToast(data.error || 'Failed to send reminders', 'error');
      }
    } catch {
      showToast('Network error sending reminders', 'error');
    } finally {
      setSendingReminder(false);
    }
  };

  const totalOutstanding = memberGroups.reduce((acc, g) => acc + g.totalPendingAmount, 0);

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-xs font-semibold text-text-muted uppercase">Pending Members</span>
          <div className="text-2xl font-black text-rose-600">{memberGroups.length}</div>
          <span className="text-[11px] text-text-secondary">Members with unpaid dues</span>
        </div>

        <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-xs font-semibold text-text-muted uppercase">Total Outstanding</span>
          <div className="text-2xl font-black text-primary">₹{totalOutstanding}</div>
          <span className="text-[11px] text-text-secondary">Cumulative uncollected dues</span>
        </div>

        <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-xs font-semibold text-text-muted uppercase">Sent Reminders</span>
          <div className="text-2xl font-black text-emerald-600">{reminderLogs.length}</div>
          <span className="text-[11px] text-text-secondary">Logged in reminder audit</span>
        </div>
      </div>

      {/* Control Bar: Search, Bulk select, Send Reminder */}
      <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search by name, ID or mobile..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={handleSelectAll}
              className="px-3 py-2 rounded-xl border border-border bg-surface-subtle hover:bg-surface text-xs font-semibold text-text-secondary transition-colors"
            >
              {selectedMemberIds.length === filteredGroups.length && filteredGroups.length > 0
                ? 'Deselect All'
                : 'Select All'}
            </button>

            <button
              onClick={() => setShowReminderModal(true)}
              disabled={selectedMemberIds.length === 0}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs transition-all disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>Send Reminders ({selectedMemberIds.length})</span>
            </button>
          </div>
        </div>

        <div className="text-[11px] text-text-muted flex items-center justify-between pt-1">
          <span>{filteredGroups.length} members with outstanding balances</span>
          {selectedMemberIds.length > 0 && (
            <span className="text-primary font-bold">
              {selectedMemberIds.length} member(s) selected for reminder
            </span>
          )}
        </div>
      </div>

      {/* Table of Pending Members */}
      <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-text-muted">Loading pending members...</div>
        ) : filteredGroups.length === 0 ? (
          <div className="py-16 text-center text-xs text-text-muted space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <p className="font-bold text-text-primary">No Outstanding Dues Found!</p>
            <p className="text-[11px] text-text-secondary">All members have cleared their monthly contributions.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50 text-text-muted uppercase text-[10px]">
                  <th className="p-4 font-semibold w-12 text-center">Select</th>
                  <th className="p-4 font-semibold">Member</th>
                  <th className="p-4 font-semibold">Contact</th>
                  <th className="p-4 font-semibold">Designation</th>
                  <th className="p-4 font-semibold text-center">Unpaid Months</th>
                  <th className="p-4 font-semibold">Total Due</th>
                  <th className="p-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredGroups.map((group) => {
                  const isSelected = selectedMemberIds.includes(group.member_id);
                  return (
                    <tr
                      key={group.member_id}
                      className={`hover:bg-surface-subtle/40 transition-colors ${
                        isSelected ? 'bg-primary/5' : ''
                      }`}
                    >
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(group.member_id)}
                          className="w-4 h-4 text-primary rounded border-border cursor-pointer"
                        />
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-2xl overflow-hidden border border-border bg-surface-subtle shrink-0">
                            <img
                              src={
                                group.profile_image ||
                                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
                              }
                              alt={group.member_name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-text-primary">{group.member_name}</div>
                            <span className="font-mono text-[10px] text-primary font-bold">
                              {group.member_code}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 text-text-secondary">{group.mobile}</td>

                      <td className="p-4 text-text-primary font-semibold">{group.designation}</td>

                      <td className="p-4 text-center">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-600 border border-rose-500/20">
                          {group.pendingMonthsCount} Month(s)
                        </span>
                      </td>

                      <td className="p-4 font-black text-rose-600 text-sm">
                        ₹{group.totalPendingAmount}
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedMemberIds([group.member_id]);
                            setShowReminderModal(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-white bg-primary hover:bg-primary-hover shadow-xs"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Remind</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reminder History Table */}
      <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-4">
        <h3 className="text-base font-bold text-text-primary">Sent Reminder Logs</h3>
        {reminderLogs.length === 0 ? (
          <div className="text-center py-6 text-xs text-text-muted">No reminders sent yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50 text-text-muted uppercase text-[10px]">
                  <th className="p-3 font-semibold">Recipient</th>
                  <th className="p-3 font-semibold">Channel</th>
                  <th className="p-3 font-semibold">Message Preview</th>
                  <th className="p-3 font-semibold">Sent At</th>
                  <th className="p-3 font-semibold">Sent By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {reminderLogs.slice(0, 10).map((rem) => (
                  <tr key={rem.id}>
                    <td className="p-3 font-bold text-text-primary">{rem.member_name || rem.member_id}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-surface-subtle border border-border">
                        {rem.channel}
                      </span>
                    </td>
                    <td className="p-3 text-text-secondary max-w-xs truncate">{rem.message}</td>
                    <td className="p-3 text-text-muted">{new Date(rem.sent_at).toLocaleString()}</td>
                    <td className="p-3 text-text-secondary">{rem.sent_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Send Reminder Modal */}
      {showReminderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-md w-full p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-2xl space-y-5 animate-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-bold text-text-primary">Send Monthly Due Reminder</h3>
                <span className="text-[11px] text-text-muted">
                  Sending to {selectedMemberIds.length} selected member(s)
                </span>
              </div>
              <button
                onClick={() => setShowReminderModal(false)}
                className="p-1.5 rounded-xl border border-border text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="font-semibold text-text-secondary">Delivery Channel</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'WEBSITE', label: 'In-App Alert', icon: Bell },
                    { id: 'WHATSAPP', label: 'WhatsApp', icon: MessageSquare },
                    { id: 'EMAIL', label: 'Email', icon: Mail },
                  ].map((ch) => {
                    const Icon = ch.icon;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setReminderChannel(ch.id as any)}
                        className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                          reminderChannel === ch.id
                            ? 'border-primary bg-primary/10 text-primary font-bold'
                            : 'border-border bg-surface text-text-secondary'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[10px]">{ch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-text-secondary">Reminder Message</label>
                <textarea
                  rows={4}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full p-3 rounded-xl border border-border bg-surface-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-xs"
                />
              </div>

              <div className="p-3 rounded-2xl bg-surface-subtle border border-border text-[11px] text-text-muted">
                Note: Reminder logs and member notification counters will be automatically updated.
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowReminderModal(false)}
                  className="px-4 py-2 rounded-xl font-semibold border border-border bg-surface hover:bg-surface-hover"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendReminder}
                  disabled={sendingReminder}
                  className="px-5 py-2 rounded-xl font-bold text-white bg-primary hover:bg-primary-hover shadow-xs flex items-center gap-1.5 disabled:opacity-50"
                >
                  {sendingReminder ? 'Sending...' : 'Send Reminder Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

