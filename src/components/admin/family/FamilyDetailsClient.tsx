'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Users,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Edit2,
  UserPlus,
  Trash2,
  Download,
  Printer,
  Crown,
  Briefcase,
  GraduationCap,
  FileSpreadsheet,
  AlertTriangle,
} from 'lucide-react';
import { Family, FamilyMember, calculateAge } from '@/types/family';
import { useToast } from '@/components/Toast';
import AdminAuthGate from '@/components/admin/family/AdminAuthGate';
import FamilyFormModal from '@/components/admin/family/FamilyFormModal';
import MemberFormModal from '@/components/admin/family/MemberFormModal';

export default function FamilyDetailsClient({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { showToast } = useToast();

  const [family, setFamily] = useState<Family | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingFamily, setEditingFamily] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [confirmRemoveMember, setConfirmRemoveMember] = useState<FamilyMember | null>(null);

  const loadFamily = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/families/${id}`);
      const data = await res.json();
      if (res.ok && data.family) {
        setFamily(data.family);
      } else {
        setFamily(null);
      }
    } catch {
      showToast('Failed to load family details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/families/${id}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (ok && data.family) setFamily(data.family);
        else setFamily(null);
      })
      .catch(() => {
        if (active) showToast('Failed to load family details', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleRemoveMember = async (member: FamilyMember) => {
    if (!family) return;
    try {
      const res = await fetch(`/api/admin/families/${family.id}/members/${member.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Removed ${member.full_name}`, 'success');
        setConfirmRemoveMember(null);
        loadFamily();
      } else {
        showToast(data.error || 'Failed to remove member', 'error');
      }
    } catch {
      showToast('Network error removing member', 'error');
    }
  };

  return (
    <AdminAuthGate>
      <div className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/admin/families"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Family Registry</span>
          </Link>

          {family && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface hover:bg-surface-hover text-xs font-semibold text-text-primary cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
              <a
                href={`/api/admin/families/export?format=xlsx&ids=${family.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface hover:bg-surface-hover text-xs font-semibold text-text-primary"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export Excel</span>
              </a>
              <a
                href={`/api/admin/families/export?format=csv&ids=${family.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface hover:bg-surface-hover text-xs font-semibold text-text-primary"
              >
                <Download className="w-3.5 h-3.5 text-sky-600" />
                <span>Export CSV</span>
              </a>
              <button
                type="button"
                onClick={() => setEditingFamily(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface hover:bg-surface-hover text-xs font-semibold text-text-primary cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5 text-primary" />
                <span>Edit Family</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddMember(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add Member</span>
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="h-44 rounded-3xl border border-border bg-surface animate-pulse" />
            <div className="h-64 rounded-3xl border border-border bg-surface animate-pulse" />
          </div>
        ) : !family ? (
          <div className="p-12 rounded-3xl border border-border bg-surface text-center space-y-3">
            <Users className="w-10 h-10 text-text-muted mx-auto" />
            <h1 className="text-lg font-bold text-text-primary">Family Not Found</h1>
            <Link
              href="/admin/families"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
            >
              Return to Families
            </Link>
          </div>
        ) : (
          <>
            {/* Family Overview Card */}
            <div className="p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-xs space-y-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-2xl border border-border bg-surface-subtle flex items-center justify-center overflow-hidden shrink-0">
                    {family.family_photo ? (
                      <img
                        src={family.family_photo}
                        alt={family.family_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Users className="w-8 h-8 text-primary" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-mono text-xs font-bold">
                        {family.family_code}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          family.status === 'ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-700'
                            : 'bg-slate-500/10 text-slate-600'
                        }`}
                      >
                        {family.status}
                      </span>
                    </div>
                    <h1 className="text-2xl font-black text-text-primary">{family.family_name}</h1>
                    <p className="text-xs text-text-secondary flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-500" />
                      <span>
                        Family Head: <strong className="text-text-primary">{family.family_head_name}</strong>
                      </span>
                    </p>
                    {family.description && (
                      <p className="text-xs text-text-secondary pt-1">{family.description}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
                  <div className="p-3.5 rounded-2xl border border-border bg-surface-subtle text-center">
                    <p className="text-[10px] font-bold uppercase text-text-secondary">Members</p>
                    <p className="text-xl font-black text-primary mt-0.5">
                      {family.members?.length || 0}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl border border-border bg-surface-subtle text-center">
                    <p className="text-[10px] font-bold uppercase text-text-secondary">City</p>
                    <p className="text-sm font-bold text-text-primary mt-1">{family.city}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl border border-border bg-surface-subtle text-center col-span-2 sm:col-span-1">
                    <p className="text-[10px] font-bold uppercase text-text-secondary">Registered</p>
                    <p className="text-xs font-bold text-text-primary mt-1.5">
                      {family.registration_date}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-border text-xs">
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-text-primary">Contact Numbers</p>
                    <p className="text-text-secondary">{family.primary_contact}</p>
                    {family.alternate_contact && (
                      <p className="text-text-muted">Alt: {family.alternate_contact}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-text-primary">Email Address</p>
                    <p className="text-text-secondary">{family.email || 'Not provided'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-text-primary">Residential Address</p>
                    <p className="text-text-secondary">
                      {family.address}, {family.city}, {family.state}{' '}
                      {family.postal_code ? `- ${family.postal_code}` : ''}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Family Members Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-text-primary">
                  Family Members ({family.members?.length || 0})
                </h2>
              </div>

              {!family.members || family.members.length === 0 ? (
                <div className="p-10 rounded-3xl border border-dashed border-border bg-surface text-center space-y-3">
                  <p className="text-sm font-semibold text-text-secondary">
                    No members added to this family yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddMember(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Add First Member
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {family.members.map((m) => {
                    const age = calculateAge(m.date_of_birth);
                    const isHead = m.member_role === 'Family Head';
                    return (
                      <div
                        key={m.id}
                        className={`p-5 rounded-2xl border bg-surface shadow-xs space-y-3 ${
                          isHead ? 'border-primary/40 ring-1 ring-primary/15' : 'border-border'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-xl border border-border bg-surface-subtle flex items-center justify-center overflow-hidden shrink-0 font-bold text-primary text-sm">
                              {m.profile_photo ? (
                                <img
                                  src={m.profile_photo}
                                  alt={m.full_name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                m.full_name.charAt(0).toUpperCase()
                              )}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-mono font-bold text-text-muted">
                                  {m.member_code}
                                </span>
                                {isHead && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                                    <Crown className="w-2.5 h-2.5" />
                                    Family Head
                                  </span>
                                )}
                              </div>
                              <h3 className="text-sm font-bold text-text-primary">{m.full_name}</h3>
                              <p className="text-xs text-text-secondary">
                                Relationship: <strong className="text-text-primary">{m.relationship_to_head}</strong>
                                {age !== null && <span> • {age} yrs</span>}
                                {m.gender && <span> • {m.gender}</span>}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 print:hidden">
                            <button
                              type="button"
                              onClick={() => setEditingMember(m)}
                              title="Edit Member"
                              className="p-1.5 rounded-lg hover:bg-surface-subtle text-text-secondary hover:text-primary cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveMember(m)}
                              title="Remove Member"
                              className="p-1.5 rounded-lg hover:bg-rose-500/10 text-text-secondary hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border text-[11px] text-text-secondary">
                          <div className="flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            <span className="truncate">{m.occupation || '—'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <GraduationCap className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            <span className="truncate">{m.education || '—'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            <span className="truncate">{m.mobile || '—'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            <span className="truncate">{m.date_of_birth || 'DOB not set'}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* Modals */}
        {editingFamily && family && (
          <FamilyFormModal
            family={family}
            onClose={() => setEditingFamily(false)}
            onSaved={() => {
              setEditingFamily(false);
              loadFamily();
            }}
          />
        )}

        {(showAddMember || editingMember) && family && (
          <MemberFormModal
            familyId={family.id}
            familyCode={family.family_code}
            defaultAddress={`${family.address}, ${family.city}`}
            member={editingMember}
            onClose={() => {
              setShowAddMember(false);
              setEditingMember(null);
            }}
            onSaved={() => {
              setShowAddMember(false);
              setEditingMember(null);
              loadFamily();
            }}
          />
        )}

        {confirmRemoveMember && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-md p-6 rounded-3xl border border-border bg-surface shadow-2xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-text-primary">Remove Family Member?</h3>
                  <p className="text-xs text-text-secondary">
                    {confirmRemoveMember.full_name} ({confirmRemoveMember.member_code})
                  </p>
                </div>
              </div>
              <p className="text-xs text-text-secondary">
                Are you sure you want to remove this member from {family?.family_code}? This action
                cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmRemoveMember(null)}
                  className="px-4 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveMember(confirmRemoveMember)}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  Remove Member
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminAuthGate>
  );
}
