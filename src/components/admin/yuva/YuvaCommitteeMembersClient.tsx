'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Eye,
  Power,
  CheckCircle2,
  XCircle,
  Phone,
  Mail,
  Calendar,
  Wallet,
  X,
  Save,
  AlertTriangle,
  Award,
} from 'lucide-react';
import { YuvaCommitteeMember } from '@/types/yuva-committee';
import { useToast } from '@/components/Toast';

const DESIGNATION_PRESETS = [
  'President',
  'Vice President',
  'Secretary',
  'Joint Secretary',
  'Treasurer',
  'Joint Treasurer',
  'Committee Member',
  'Member',
];

export default function YuvaCommitteeMembersClient() {
  const { showToast } = useToast();
  const [members, setMembers] = useState<YuvaCommitteeMember[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & filters
  const [searchQuery, setSearchQuery] = useState('');
  const [designationFilter, setDesignationFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  // Modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingMember, setEditingMember] = useState<YuvaCommitteeMember | null>(null);
  const [viewingMember, setViewingMember] = useState<YuvaCommitteeMember | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState<YuvaCommitteeMember | null>(null);

  // Form state
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('Member');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  const [monthlyContribution, setMonthlyContribution] = useState('50');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadMembers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/yuva-committee/members');
      const data = await res.json();
      if (res.ok && data.members) {
        setMembers(data.members);
      } else {
        showToast(data.error || 'Failed to load committee members', 'error');
      }
    } catch {
      showToast('Network error loading committee members', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/admin/yuva-committee/members')
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!active) return;
        if (ok && d.members) setMembers(d.members);
        else showToast(d.error || 'Failed to load committee members', 'error');
      })
      .catch(() => {
        if (active) showToast('Network error loading committee members', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const designations = useMemo(() => {
    const set = new Set<string>(DESIGNATION_PRESETS);
    for (const m of members) {
      if (m.designation) set.add(m.designation);
    }
    return Array.from(set);
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      const matchSearch =
        !q ||
        m.full_name.toLowerCase().includes(q) ||
        (m.designation || '').toLowerCase().includes(q);
      const matchDesignation =
        designationFilter === 'ALL' || m.designation === designationFilter;
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && m.is_active) ||
        (statusFilter === 'INACTIVE' && !m.is_active);
      return matchSearch && matchDesignation && matchStatus;
    });
  }, [members, searchQuery, designationFilter, statusFilter]);

  const activeCount = useMemo(
    () => members.filter((m) => m.is_active).length,
    [members]
  );

  const totalMonthlyPool = useMemo(
    () =>
      members
        .filter((m) => m.is_active)
        .reduce((sum, m) => sum + Number(m.monthly_contribution || 0), 0),
    [members]
  );

  const openAddModal = () => {
    setEditingMember(null);
    setFullName('');
    setDesignation('Member');
    setMobile('');
    setEmail('');
    setJoiningDate(new Date().toISOString().split('T')[0]);
    setMonthlyContribution('50');
    setIsActive(true);
    setShowFormModal(true);
  };

  const openEditModal = (m: YuvaCommitteeMember) => {
    setEditingMember(m);
    setFullName(m.full_name);
    setDesignation(m.designation || 'Member');
    setMobile(m.mobile || '');
    setEmail(m.email || '');
    setJoiningDate(m.joining_date || new Date().toISOString().split('T')[0]);
    setMonthlyContribution(String(m.monthly_contribution ?? 50));
    setIsActive(m.is_active);
    setShowFormModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const contribNum = Number(monthlyContribution);
    if (!fullName.trim()) {
      showToast('Full name is required.', 'error');
      return;
    }
    if (isNaN(contribNum) || contribNum < 0) {
      showToast('Monthly contribution must be 0 or greater.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        designation: designation.trim() || 'Member',
        mobile: mobile.trim() || null,
        email: email.trim() || null,
        joining_date: joiningDate || undefined,
        monthly_contribution: contribNum,
        is_active: isActive,
      };

      const url = editingMember
        ? `/api/admin/yuva-committee/members/${editingMember.id}`
        : '/api/admin/yuva-committee/members';
      const method = editingMember ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast(data.message || 'Member saved successfully', 'success');
        setShowFormModal(false);
        setEditingMember(null);
        loadMembers();
      } else {
        showToast(data.error || 'Failed to save member', 'error');
      }
    } catch {
      showToast('Network error saving member', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (m: YuvaCommitteeMember, nextActive: boolean) => {
    try {
      const res = await fetch(`/api/admin/yuva-committee/members/${m.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: nextActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(
          `${m.full_name} is now ${nextActive ? 'Active' : 'Inactive'}.`,
          'success'
        );
        setConfirmDeactivate(null);
        loadMembers();
      } else {
        showToast(data.error || 'Failed to update status', 'error');
      }
    } catch {
      showToast('Network error updating status', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
            <Award className="w-3.5 h-3.5" />
            Yuva Committee • Supabase
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-text-primary">
            Yuva Committee Members
          </h1>
          <p className="text-xs text-text-secondary">
            Manage committee designations, monthly ₹50 contributions, and active member status.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Committee Member</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs">
          <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            Total Committee Members
          </p>
          <p className="text-2xl font-black text-text-primary mt-1">{members.length}</p>
        </div>
        <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs">
          <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            Active Committee Members
          </p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{activeCount}</p>
        </div>
        <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs">
          <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            Active Monthly Contribution
          </p>
          <p className="text-2xl font-black text-primary mt-1">
            ₹{totalMonthlyPool.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by member name or designation..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={designationFilter}
            onChange={(e) => setDesignationFilter(e.target.value)}
            aria-label="Filter by designation"
            className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
          >
            <option value="ALL">All Designations</option>
            {designations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
            aria-label="Filter by status"
            className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* List / Table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-2xl border border-border bg-surface animate-pulse" />
          ))}
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="p-12 rounded-3xl border border-dashed border-border bg-surface text-center space-y-2">
          <Users className="w-10 h-10 text-text-muted mx-auto" />
          <h3 className="text-base font-bold text-text-primary">No matching committee members</h3>
          <p className="text-xs text-text-secondary">
            Adjust your search/filters or add a new Yuva Committee member.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block rounded-3xl border border-border bg-surface shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                    <th className="py-3.5 px-4">Member Name</th>
                    <th className="py-3.5 px-3">Designation</th>
                    <th className="py-3.5 px-3">Mobile</th>
                    <th className="py-3.5 px-3">Email</th>
                    <th className="py-3.5 px-3">Joining Date</th>
                    <th className="py-3.5 px-3">Monthly</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-surface-hover/60 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-text-primary">{m.full_name}</td>
                      <td className="py-3.5 px-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold text-[11px]">
                          {m.designation}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-text-secondary">{m.mobile || '—'}</td>
                      <td className="py-3.5 px-3 text-text-secondary">{m.email || '—'}</td>
                      <td className="py-3.5 px-3 text-text-muted">{m.joining_date}</td>
                      <td className="py-3.5 px-3 font-bold text-text-primary">
                        ₹{Number(m.monthly_contribution).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-3">
                        {m.is_active ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 font-bold text-[10px]">
                            <CheckCircle2 className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-500/10 text-slate-600 font-bold text-[10px]">
                            <XCircle className="w-3 h-3" /> Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingMember(m)}
                            title="View Details"
                            className="p-1.5 rounded-lg hover:bg-surface-subtle text-text-secondary hover:text-primary cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(m)}
                            title="Edit Member"
                            className="p-1.5 rounded-lg hover:bg-surface-subtle text-text-secondary hover:text-primary cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              m.is_active
                                ? setConfirmDeactivate(m)
                                : handleToggleActive(m, true)
                            }
                            title={m.is_active ? 'Deactivate Member' : 'Activate Member'}
                            className={`p-1.5 rounded-lg hover:bg-surface-subtle cursor-pointer ${
                              m.is_active
                                ? 'text-text-secondary hover:text-amber-600'
                                : 'text-emerald-600 hover:text-emerald-700'
                            }`}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filteredMembers.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-2xl border border-border bg-surface shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-text-primary">{m.full_name}</h3>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                      {m.designation}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      m.is_active
                        ? 'bg-emerald-500/10 text-emerald-700'
                        : 'bg-slate-500/10 text-slate-600'
                    }`}
                  >
                    {m.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-text-muted" />
                    {m.mobile || '—'}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-text-primary">
                    <Wallet className="w-3.5 h-3.5 text-primary" />
                    ₹{Number(m.monthly_contribution).toFixed(0)}/mo
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setViewingMember(m)}
                    className="flex-1 py-1.5 px-3 rounded-xl bg-primary/10 text-primary text-xs font-bold cursor-pointer"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(m)}
                    className="py-1.5 px-3 rounded-xl border border-border text-xs font-semibold text-text-primary cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      m.is_active ? setConfirmDeactivate(m) : handleToggleActive(m, true)
                    }
                    className="py-1.5 px-3 rounded-xl border border-border text-xs font-semibold text-text-secondary cursor-pointer"
                  >
                    {m.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      {showFormModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl border border-border bg-surface shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-subtle">
              <h2 className="text-base font-bold text-text-primary">
                {editingMember ? 'Edit Committee Member' : 'Add Committee Member'}
              </h2>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="p-1 rounded-lg text-text-muted hover:text-text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-secondary">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary">Designation</label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
                  >
                    {designations.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary">
                    Monthly Contribution (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={monthlyContribution}
                    onChange={(e) => setMonthlyContribution(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary">Mobile</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="9999990001"
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="member@example.com"
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary">Joining Date</label>
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-text-primary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary"
                    />
                    <span>Active Committee Member</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Saving...' : editingMember ? 'Save Changes' : 'Add Member'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {viewingMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md p-6 rounded-3xl border border-border bg-surface shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
                  {viewingMember.designation}
                </span>
                <h3 className="text-lg font-black text-text-primary mt-1">
                  {viewingMember.full_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingMember(null)}
                className="p-1 rounded-lg text-text-muted hover:text-text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> Mobile
                </span>
                <span className="font-semibold text-text-primary">
                  {viewingMember.mobile || 'Not provided'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Email
                </span>
                <span className="font-semibold text-text-primary">
                  {viewingMember.email || 'Not provided'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Joining Date
                </span>
                <span className="font-semibold text-text-primary">
                  {viewingMember.joining_date}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5" /> Monthly Contribution
                </span>
                <span className="font-bold text-primary">
                  ₹{Number(viewingMember.monthly_contribution).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Status</span>
                <span className="font-bold text-text-primary">
                  {viewingMember.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Deactivate Dialog */}
      {confirmDeactivate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md p-6 rounded-3xl border border-border bg-surface shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-600">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-text-primary">Deactivate Member?</h3>
                <p className="text-xs text-text-secondary">{confirmDeactivate.full_name}</p>
              </div>
            </div>
            <p className="text-xs text-text-secondary">
              Are you sure you want to mark this committee member as inactive? You can reactivate
              them at any time.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeactivate(null)}
                className="px-4 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text-secondary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleToggleActive(confirmDeactivate, false)}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
              >
                Deactivate Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
