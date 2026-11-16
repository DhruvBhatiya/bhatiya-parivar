'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  UserPlus,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
  Eye,
  Plus,
  X,
  Save,
  Lock,
} from 'lucide-react';
import { MemberProfile, Designation } from '@/types/yuva';
import { useToast } from '@/components/Toast';

export default function ManageMembersTab() {
  const { showToast } = useToast();
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [designationFilter, setDesignationFilter] = useState('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberProfile | null>(null);
  const [viewingHistoryMember, setViewingHistoryMember] = useState<MemberProfile | null>(null);
  const [memberHistory, setMemberHistory] = useState<any[]>([]);

  // Add Member Form State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newDesignationId, setNewDesignationId] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newBio, setNewBio] = useState('');
  const [newStatus, setNewStatus] = useState<'ACTIVE' | 'PENDING'>('ACTIVE');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadMembersData();
  }, []);

  async function loadMembersData() {
    setLoading(true);
    try {
      const [membersRes, desigRes] = await Promise.all([
        fetch('/api/yuva/members?admin=true'),
        fetch('/api/yuva/designations'),
      ]);
      const membersData = await membersRes.json();
      const desigData = await desigRes.json();

      if (membersData.members) setMembers(membersData.members);
      if (desigData.designations) {
        setDesignations(desigData.designations);
        if (desigData.designations.length > 0 && !newDesignationId) {
          setNewDesignationId(desigData.designations[0].id);
        }
      }
    } catch {
      showToast('Error loading members data', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Filtered members
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchSearch =
        m.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.member_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.mobile.includes(searchQuery);

      const matchStatus = statusFilter === 'ALL' || m.membership_status === statusFilter;
      const matchDesignation =
        designationFilter === 'ALL' || m.designation_id === designationFilter;

      return matchSearch && matchStatus && matchDesignation;
    });
  }, [members, searchQuery, statusFilter, designationFilter]);

  // Status Counts
  const totalCount = members.length;
  const activeCount = members.filter((m) => m.membership_status === 'ACTIVE').length;
  const pendingCount = members.filter((m) => m.membership_status === 'PENDING').length;
  const inactiveCount = members.filter((m) => m.membership_status === 'INACTIVE').length;

  // Actions
  const handleStatusChange = async (memberId: string, newStat: 'ACTIVE' | 'INACTIVE' | 'REJECTED') => {
    try {
      const res = await fetch(`/api/yuva/members/${memberId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_STATUS', status: newStat }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message, 'success');
        loadMembersData();
      } else {
        showToast(data.error || 'Failed to update status', 'error');
      }
    } catch {
      showToast('Network error updating status', 'error');
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail || !newMobile) {
      showToast('Name, email, and mobile are required', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/yuva/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: newName,
          email: newEmail,
          mobile: newMobile,
          designation_id: newDesignationId,
          address: newAddress,
          bio: newBio,
          membership_status: newStatus,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message || 'Member added successfully', 'success');
        setShowAddModal(false);
        setNewName('');
        setNewEmail('');
        setNewMobile('');
        setNewAddress('');
        setNewBio('');
        loadMembersData();
      } else {
        showToast(data.error || 'Failed to add member', 'error');
      }
    } catch {
      showToast('Network error adding member', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    try {
      const res = await fetch(`/api/yuva/members/${editingMember.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: editingMember.full_name,
          mobile: editingMember.mobile,
          address: editingMember.address,
          bio: editingMember.bio,
          designation_id: editingMember.designation_id,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Member details updated', 'success');
        setEditingMember(null);
        loadMembersData();
      } else {
        showToast(data.error || 'Failed to update member', 'error');
      }
    } catch {
      showToast('Network error updating member', 'error');
    }
  };

  const handleViewContributionHistory = async (member: MemberProfile) => {
    setViewingHistoryMember(member);
    try {
      const res = await fetch(`/api/yuva/contributions?member_id=${member.id}`);
      const data = await res.json();
      if (data.contributions) {
        setMemberHistory(data.contributions);
      }
    } catch {
      showToast('Error loading contribution history', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Statistics Header */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-xs font-semibold text-text-muted uppercase">Total Members</span>
          <div className="text-2xl font-black text-text-primary">{totalCount}</div>
          <span className="text-[11px] text-text-secondary">Registered Yuva members</span>
        </div>

        <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-xs font-semibold text-text-muted uppercase">Active Members</span>
          <div className="text-2xl font-black text-emerald-600">{activeCount}</div>
          <span className="text-[11px] text-emerald-600">Generating monthly dues</span>
        </div>

        <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-xs font-semibold text-text-muted uppercase">Pending Approval</span>
          <div className="text-2xl font-black text-amber-600">{pendingCount}</div>
          <span className="text-[11px] text-amber-600">Awaiting admin review</span>
        </div>

        <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
          <span className="text-xs font-semibold text-text-muted uppercase">Inactive Members</span>
          <div className="text-2xl font-black text-text-muted">{inactiveCount}</div>
          <span className="text-[11px] text-text-muted">Dues suspended</span>
        </div>
      </div>

      {/* Control / Filter Bar */}
      <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search by name, ID, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
            >
              <option value="ALL">All Statuses ({totalCount})</option>
              <option value="ACTIVE">Active ({activeCount})</option>
              <option value="PENDING">Pending Approval ({pendingCount})</option>
              <option value="INACTIVE">Inactive ({inactiveCount})</option>
            </select>

            <select
              value={designationFilter}
              onChange={(e) => setDesignationFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
            >
              <option value="ALL">All Designations</option>
              {designations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs transition-all shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Member Manually</span>
            </button>
          </div>
        </div>

        <div className="text-[11px] text-text-muted">
          Showing {filteredMembers.length} of {totalCount} total members
        </div>
      </div>

      {/* Members Table */}
      <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-text-muted">Loading members list...</div>
        ) : filteredMembers.length === 0 ? (
          <div className="py-16 text-center text-xs text-text-muted">No members found matching filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50 text-text-muted uppercase text-[10px]">
                  <th className="p-4 font-semibold">Member</th>
                  <th className="p-4 font-semibold">Contact</th>
                  <th className="p-4 font-semibold">Designation</th>
                  <th className="p-4 font-semibold">Joining Date</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-surface-subtle/40 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl overflow-hidden border border-border bg-surface-subtle shrink-0">
                          <img
                            src={
                              m.profile_image ||
                              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
                            }
                            alt={m.full_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-bold text-text-primary">{m.full_name}</div>
                          <span className="font-mono text-[10px] text-primary font-bold">
                            {m.member_code}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 space-y-0.5 text-text-secondary">
                      <div>{m.mobile}</div>
                      <div className="text-[11px] text-text-muted">{m.email}</div>
                    </td>

                    <td className="p-4 font-semibold text-text-primary">
                      {m.designation?.name || 'Executive Member'}
                    </td>

                    <td className="p-4 text-text-muted">{m.joining_date}</td>

                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          m.membership_status === 'ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                            : m.membership_status === 'PENDING'
                            ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-600 border border-rose-500/20'
                        }`}
                      >
                        {m.membership_status}
                      </span>
                    </td>

                    <td className="p-4 text-right space-x-1">
                      {m.membership_status === 'PENDING' ? (
                        <>
                          <button
                            onClick={() => handleStatusChange(m.id, 'ACTIVE')}
                            title="Approve Member"
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleStatusChange(m.id, 'REJECTED')}
                            title="Reject Member"
                            className="px-2 py-1 rounded-lg text-[11px] font-semibold text-rose-600 border border-rose-500/20 hover:bg-rose-500/10"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleViewContributionHistory(m)}
                            title="View Dues History"
                            className="p-1.5 rounded-lg border border-border hover:bg-surface-subtle text-text-secondary hover:text-text-primary"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setEditingMember(m)}
                            title="Edit Details"
                            className="p-1.5 rounded-lg border border-border hover:bg-surface-subtle text-primary hover:bg-primary/10"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {m.membership_status === 'ACTIVE' ? (
                            <button
                              onClick={() => handleStatusChange(m.id, 'INACTIVE')}
                              title="Deactivate Member"
                              className="px-2 py-1 rounded-lg text-[10px] font-semibold text-amber-600 border border-amber-500/20 hover:bg-amber-500/10"
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => handleStatusChange(m.id, 'ACTIVE')}
                              title="Activate Member"
                              className="px-2 py-1 rounded-lg text-[10px] font-semibold text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500/10"
                            >
                              Activate
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-lg w-full p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-2xl space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-bold text-text-primary">Add New Yuva Member</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-xl border border-border text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-text-secondary">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={newMobile}
                    onChange={(e) => setNewMobile(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-text-secondary">Designation</label>
                  <select
                    value={newDesignationId}
                    onChange={(e) => setNewDesignationId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                  >
                    {designations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-text-secondary">Address (Optional)</label>
                  <input
                    type="text"
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-text-secondary">Bio / Notes (Optional)</label>
                  <textarea
                    rows={2}
                    value={newBio}
                    onChange={(e) => setNewBio(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-border bg-surface hover:bg-surface-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs"
                >
                  {submitting ? 'Creating...' : 'Create Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-md w-full p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-2xl space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-bold text-text-primary">Edit Member Details</h3>
                <span className="text-[11px] font-mono text-primary font-bold">{editingMember.member_code}</span>
              </div>
              <button
                onClick={() => setEditingMember(null)}
                className="p-1.5 rounded-xl border border-border text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingMember.full_name}
                  onChange={(e) => setEditingMember({ ...editingMember, full_name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={editingMember.mobile}
                  onChange={(e) => setEditingMember({ ...editingMember, mobile: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Committee Designation</label>
                <select
                  value={editingMember.designation_id}
                  onChange={(e) => setEditingMember({ ...editingMember, designation_id: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                >
                  {designations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Address</label>
                <input
                  type="text"
                  value={editingMember.address || ''}
                  onChange={(e) => setEditingMember({ ...editingMember, address: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Bio / Roles</label>
                <textarea
                  rows={2}
                  value={editingMember.bio || ''}
                  onChange={(e) => setEditingMember({ ...editingMember, bio: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-border bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Contribution History Modal */}
      {viewingHistoryMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-2xl w-full p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-2xl space-y-4 animate-in zoom-in-95 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-border shrink-0">
              <div>
                <h3 className="text-base font-bold text-text-primary">
                  Contribution History: {viewingHistoryMember.full_name}
                </h3>
                <span className="text-[11px] text-text-muted">
                  ID: {viewingHistoryMember.member_code} • {viewingHistoryMember.designation?.name}
                </span>
              </div>
              <button
                onClick={() => setViewingHistoryMember(null)}
                className="p-1.5 rounded-xl border border-border text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              {memberHistory.length === 0 ? (
                <div className="py-12 text-center text-xs text-text-muted">
                  No contribution dues generated for this member yet.
                </div>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle text-text-muted uppercase text-[10px]">
                      <th className="p-3 font-semibold">Month & Year</th>
                      <th className="p-3 font-semibold">Expected</th>
                      <th className="p-3 font-semibold">Paid</th>
                      <th className="p-3 font-semibold">Remaining</th>
                      <th className="p-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {memberHistory.map((h: any) => (
                      <tr key={h.id}>
                        <td className="p-3 font-bold text-text-primary">
                          {h.contribution_month}/{h.contribution_year}
                        </td>
                        <td className="p-3 text-text-secondary">₹{h.expected_amount}</td>
                        <td className="p-3 font-bold text-emerald-600">₹{h.paid_amount}</td>
                        <td className="p-3 font-bold text-rose-600">₹{h.remaining_amount}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              h.status === 'PAID'
                                ? 'bg-emerald-500/10 text-emerald-600'
                                : 'bg-amber-500/10 text-amber-600'
                            }`}
                          >
                            {h.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="pt-3 border-t border-border flex justify-end shrink-0">
              <button
                onClick={() => setViewingHistoryMember(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-border bg-surface hover:bg-surface-hover"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

