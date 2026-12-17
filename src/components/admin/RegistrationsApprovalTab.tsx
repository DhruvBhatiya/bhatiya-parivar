'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Home, Award, Clock } from 'lucide-react';
import { useToast } from '@/components/Toast';

interface FamilyRegistrationRow {
  id: string;
  full_name: string;
  mobile: string | null;
  email: string | null;
  member_code: string;
  registration_status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  families?: {
    family_name?: string;
    family_code?: string;
    city?: string;
  } | null;
}

interface CommitteeRegistrationRow {
  id: string;
  full_name: string;
  designation: string;
  mobile: string | null;
  email: string | null;
  is_active: boolean;
  registration_status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

const DESIGNATION_OPTIONS = [
  'President',
  'Vice President',
  'Secretary',
  'Joint Secretary',
  'Treasurer',
  'Joint Treasurer',
  'Executive Committee Member',
];

export default function RegistrationsApprovalTab() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'family' | 'committee'>('family');
  const [familyRows, setFamilyRows] = useState<FamilyRegistrationRow[]>([]);
  const [committeeRows, setCommitteeRows] = useState<CommitteeRegistrationRow[]>([]);

  const loadRegistrations = () => {
    fetch('/api/admin/registrations', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setFamilyRows(d.familyRegistrations || []);
          setCommitteeRows(d.committeeRegistrations || []);
        }
      })
      .catch(() => showToast('Failed to load registrations', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRegistrations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAction = async (
    type: 'family' | 'committee',
    id: string,
    registration_status: 'APPROVED' | 'REJECTED',
    designation?: string
  ) => {
    try {
      const res = await fetch('/api/admin/registrations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id, registration_status, designation }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to update registration', 'error');
        return;
      }
      showToast(`Registration ${registration_status.toLowerCase()}`, 'success');
      loadRegistrations();
    } catch {
      showToast('Error updating registration', 'error');
    }
  };

  const pendingFamilyCount = familyRows.filter((r) => r.registration_status === 'PENDING').length;
  const pendingCommitteeCount = committeeRows.filter((r) => r.registration_status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('family')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
            activeTab === 'family'
              ? 'bg-[#142B4A] text-white'
              : 'bg-white border border-[#E2E8F0] text-[#142B4A]'
          }`}
        >
          <Home className="w-4 h-4 text-[#D4A84F]" />
          <span>Family Registrations ({familyRows.length})</span>
          {pendingFamilyCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#D4A84F] text-[#142B4A] text-[10px] font-black">
              {pendingFamilyCount} Pending
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('committee')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
            activeTab === 'committee'
              ? 'bg-[#142B4A] text-white'
              : 'bg-white border border-[#E2E8F0] text-[#142B4A]'
          }`}
        >
          <Award className="w-4 h-4 text-[#D4A84F]" />
          <span>Yuva Committee Registrations ({committeeRows.length})</span>
          {pendingCommitteeCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#D4A84F] text-[#142B4A] text-[10px] font-black">
              {pendingCommitteeCount} Pending
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-xs text-[#64748B]">Loading registrations...</div>
      ) : activeTab === 'family' ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white dark:bg-[#112238] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F2] dark:bg-surface border-b border-[#E2E8F0] text-[11px] uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Family</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EDF3]">
              {familyRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#142B4A] dark:text-white">{row.full_name}</div>
                    <div className="text-[11px] text-[#64748B]">
                      {row.mobile} {row.email ? `• ${row.email}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">
                    {row.families?.family_name || '—'} ({row.families?.city || '—'})
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        row.registration_status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : row.registration_status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      {row.registration_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleAction('family', row.id, 'APPROVED')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction('family', row.id, 'REJECTED')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                    >
                      <XCircle className="w-3 h-3" />
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
              {familyRows.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[#64748B]">
                    No self-registered Family Member accounts yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white dark:bg-[#112238] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F2] dark:bg-surface border-b border-[#E2E8F0] text-[11px] uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EDF3]">
              {committeeRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#142B4A] dark:text-white">{row.full_name}</div>
                    <div className="text-[11px] text-[#64748B]">
                      {row.mobile} • {row.email}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={row.designation}
                      onChange={(e) =>
                        handleAction(
                          'committee',
                          row.id,
                          row.registration_status === 'REJECTED' ? 'APPROVED' : 'APPROVED',
                          e.target.value
                        )
                      }
                      className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#FAF8F2] text-xs font-bold text-[#142B4A]"
                    >
                      {DESIGNATION_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        row.registration_status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : row.registration_status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {row.registration_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleAction('committee', row.id, 'APPROVED')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction('committee', row.id, 'REJECTED')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                    >
                      <XCircle className="w-3 h-3" />
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
              {committeeRows.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[#64748B]">
                    No self-registered Yuva Committee accounts yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
