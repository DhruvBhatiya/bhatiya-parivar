'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  Plus,
  Upload,
  Download,
  Eye,
  Edit2,
  UserPlus,
  Trash2,
  Power,
  MapPin,
  Phone,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  FileSpreadsheet,
  Globe,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Family, FamilyDirectorySettings } from '@/types/family';
import { useToast } from '@/components/Toast';
import FamilyFormModal from './FamilyFormModal';
import MemberFormModal from './MemberFormModal';

type SortField = 'family_code' | 'family_name' | 'member_count' | 'registration_date';

export default function FamilyManagementClient() {
  const { showToast } = useToast();
  const [families, setFamilies] = useState<Family[]>([]);
  const [loading, setLoading] = useState(true);
  const [dirSettings, setDirSettings] = useState<FamilyDirectorySettings | null>(null);

  // Filters & sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [memberCountFilter, setMemberCountFilter] = useState<'ALL' | '1-2' | '3-5' | '6+'>('ALL');
  const [sortField, setSortField] = useState<SortField>('family_code');
  const [sortAsc, setSortAsc] = useState(true);

  // Selection & pagination
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingFamily, setEditingFamily] = useState<Family | null>(null);
  const [addingMemberTo, setAddingMemberTo] = useState<Family | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Family | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [famRes, setRes] = await Promise.all([
        fetch('/api/admin/families?includeMembers=true'),
        fetch('/api/admin/families/settings'),
      ]);
      const famData = await famRes.json();
      const setData = await setRes.json();
      if (famRes.ok && famData.families) setFamilies(famData.families);
      if (setRes.ok && setData.settings) setDirSettings(setData.settings);
    } catch {
      showToast('Failed to load families', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/admin/families?includeMembers=true').then((r) => r.json().then((d) => ({ ok: r.ok, d }))),
      fetch('/api/admin/families/settings').then((r) => r.json().then((d) => ({ ok: r.ok, d }))),
    ])
      .then(([famRes, setRes]) => {
        if (!active) return;
        if (famRes.ok && famRes.d.families) setFamilies(famRes.d.families);
        if (setRes.ok && setRes.d.settings) setDirSettings(setRes.d.settings);
      })
      .catch(() => {
        if (active) showToast('Failed to load families', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const f of families) {
      if (f.city) set.add(f.city.trim());
    }
    return Array.from(set).sort();
  }, [families]);

  const filteredFamilies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = families.filter((f) => {
      const matchSearch =
        !q ||
        f.family_name.toLowerCase().includes(q) ||
        f.family_code.toLowerCase().includes(q) ||
        f.family_head_name.toLowerCase().includes(q) ||
        f.primary_contact.toLowerCase().includes(q) ||
        f.city.toLowerCase().includes(q);

      const matchCity = cityFilter === 'ALL' || f.city.toLowerCase() === cityFilter.toLowerCase();
      const matchStatus = statusFilter === 'ALL' || f.status === statusFilter;

      const count = f.member_count ?? f.members?.length ?? 0;
      let matchCount = true;
      if (memberCountFilter === '1-2') matchCount = count >= 1 && count <= 2;
      else if (memberCountFilter === '3-5') matchCount = count >= 3 && count <= 5;
      else if (memberCountFilter === '6+') matchCount = count >= 6;

      return matchSearch && matchCity && matchStatus && matchCount;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'family_code') cmp = a.family_code.localeCompare(b.family_code);
      else if (sortField === 'family_name') cmp = a.family_name.localeCompare(b.family_name);
      else if (sortField === 'member_count') {
        cmp = (a.member_count ?? 0) - (b.member_count ?? 0);
      } else if (sortField === 'registration_date') {
        cmp = (a.registration_date || '').localeCompare(b.registration_date || '');
      }
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [families, searchQuery, cityFilter, statusFilter, memberCountFilter, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredFamilies.length / pageSize));
  const paginated = filteredFamilies.slice((page - 1) * pageSize, page * pageSize);

  const totalMembersCount = useMemo(
    () => families.reduce((sum, f) => sum + (f.member_count ?? f.members?.length ?? 0), 0),
    [families]
  );
  const activeFamiliesCount = useMemo(
    () => families.filter((f) => f.status === 'ACTIVE').length,
    [families]
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllPage = () => {
    const pageIds = paginated.map((f) => f.id);
    const allSelected = pageIds.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) pageIds.forEach((id) => next.delete(id));
      else pageIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const handleToggleStatus = async (fam: Family) => {
    const nextStatus = fam.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      const res = await fetch(`/api/admin/families/${fam.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`${fam.family_code} marked ${nextStatus}`, 'success');
        loadData();
      } else {
        showToast(data.error || 'Failed to update status', 'error');
      }
    } catch {
      showToast('Network error updating status', 'error');
    }
  };

  const handleDeleteFamily = async (fam: Family) => {
    try {
      const res = await fetch(`/api/admin/families/${fam.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Deleted ${fam.family_code}`, 'success');
        setConfirmDelete(null);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(fam.id);
          return next;
        });
        loadData();
      } else {
        showToast(data.error || 'Failed to delete family', 'error');
      }
    } catch {
      showToast('Network error deleting family', 'error');
    }
  };

  const handleTogglePublicDirectory = async () => {
    if (!dirSettings) return;
    try {
      const res = await fetch('/api/admin/families/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          public_directory_enabled: !dirSettings.public_directory_enabled,
        }),
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        setDirSettings(data.settings);
        showToast(
          data.settings.public_directory_enabled
            ? 'Public /families directory enabled'
            : 'Public /families directory disabled',
          'success'
        );
      }
    } catch {
      showToast('Failed to update directory settings', 'error');
    }
  };

  const buildExportUrl = (format: 'xlsx' | 'csv', ids?: string[]) => {
    const params = new URLSearchParams({ format });
    if (ids && ids.length > 0) params.set('ids', ids.join(','));
    else {
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (cityFilter !== 'ALL') params.set('city', cityFilter);
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
    }
    return `/api/admin/families/export?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      {/* Header & Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-3xl border border-border bg-surface shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary">
              <Users className="w-3.5 h-3.5" />
              Family Registry
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-text-primary">
            Bhatiya Parivar Family Management
          </h1>
          <p className="text-xs text-text-secondary">
            Manage households, family heads, member relationships, and bulk Excel/CSV imports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/families/import"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle hover:bg-surface-hover text-xs font-semibold text-text-primary transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-primary" />
            <span>Bulk Import</span>
          </Link>

          <a
            href={buildExportUrl('xlsx')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle hover:bg-surface-hover text-xs font-semibold text-text-primary transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export Excel</span>
          </a>

          <a
            href={buildExportUrl('csv')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle hover:bg-surface-hover text-xs font-semibold text-text-primary transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-sky-600" />
            <span>Export CSV</span>
          </a>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Family</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs">
          <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            Total Families
          </p>
          <p className="text-2xl font-black text-text-primary mt-1">{families.length}</p>
        </div>
        <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs">
          <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            Active Households
          </p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{activeFamiliesCount}</p>
        </div>
        <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs">
          <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            Total Family Members
          </p>
          <p className="text-2xl font-black text-primary mt-1">{totalMembersCount}</p>
        </div>
        <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
              Public Directory
            </p>
            <p className="text-xs font-bold text-text-primary mt-1">
              {dirSettings?.public_directory_enabled ? 'Enabled (/families)' : 'Private (Admin Only)'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleTogglePublicDirectory}
            aria-label="Toggle public family directory"
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
              dirSettings?.public_directory_enabled
                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30'
                : 'bg-surface-subtle text-text-secondary border-border hover:bg-surface-hover'
            }`}
          >
            <Globe className="w-3.5 h-3.5 inline mr-1" />
            {dirSettings?.public_directory_enabled ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search Family ID, name, head, contact, or city..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by city"
              className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
            >
              <option value="ALL">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={memberCountFilter}
              onChange={(e) => {
                setMemberCountFilter(e.target.value as 'ALL' | '1-2' | '3-5' | '6+');
                setPage(1);
              }}
              aria-label="Filter by member count"
              className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
            >
              <option value="ALL">All Sizes</option>
              <option value="1-2">1–2 Members</option>
              <option value="3-5">3–5 Members</option>
              <option value="6+">6+ Members</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE');
                setPage(1);
              }}
              aria-label="Filter by status"
              className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Inactive Only</option>
            </select>
          </div>
        </div>

        {/* Bulk Selection Bar */}
        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-primary/10 border border-primary/20">
            <span className="text-xs font-bold text-primary">
              {selectedIds.size} {selectedIds.size === 1 ? 'family' : 'families'} selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={buildExportUrl('xlsx', Array.from(selectedIds))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-semibold text-text-primary hover:bg-surface-hover"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                Export Selected (.xlsx)
              </a>
              <a
                href={buildExportUrl('csv', Array.from(selectedIds))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-semibold text-text-primary hover:bg-surface-hover"
              >
                <Download className="w-3.5 h-3.5 text-sky-600" />
                Export Selected (.csv)
              </a>
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 rounded-2xl border border-border bg-surface animate-pulse" />
          ))}
        </div>
      ) : filteredFamilies.length === 0 ? (
        <div className="p-12 rounded-3xl border border-dashed border-border bg-surface text-center space-y-3">
          <Users className="w-10 h-10 text-text-muted mx-auto" />
          <h3 className="text-base font-bold text-text-primary">No matching families found</h3>
          <p className="text-xs text-text-secondary max-w-md mx-auto">
            Try adjusting your search or filters, or register a new family / bulk import from Excel.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block rounded-3xl border border-border bg-surface shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                    <th className="py-3.5 px-4 w-10">
                      <input
                        type="checkbox"
                        aria-label="Select all on page"
                        checked={paginated.length > 0 && paginated.every((f) => selectedIds.has(f.id))}
                        onChange={toggleSelectAllPage}
                        className="rounded border-border text-primary focus:ring-primary cursor-pointer"
                      />
                    </th>
                    <th className="py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => toggleSort('family_code')}
                        className="inline-flex items-center gap-1 hover:text-text-primary cursor-pointer"
                      >
                        Family ID <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => toggleSort('family_name')}
                        className="inline-flex items-center gap-1 hover:text-text-primary cursor-pointer"
                      >
                        Family Name <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-3">Family Head</th>
                    <th className="py-3.5 px-3">Contact</th>
                    <th className="py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => toggleSort('member_count')}
                        className="inline-flex items-center gap-1 hover:text-text-primary cursor-pointer"
                      >
                        Members <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-3">City</th>
                    <th className="py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => toggleSort('registration_date')}
                        className="inline-flex items-center gap-1 hover:text-text-primary cursor-pointer"
                      >
                        Registered <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {paginated.map((fam) => {
                    const count = fam.member_count ?? fam.members?.length ?? 0;
                    return (
                      <tr key={fam.id} className="hover:bg-surface-hover/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <input
                            type="checkbox"
                            aria-label={`Select ${fam.family_code}`}
                            checked={selectedIds.has(fam.id)}
                            onChange={() => toggleSelect(fam.id)}
                            className="rounded border-border text-primary focus:ring-primary cursor-pointer"
                          />
                        </td>
                        <td className="py-3.5 px-3 font-mono font-bold text-primary">
                          <Link href={`/admin/families/${fam.id}`} className="hover:underline">
                            {fam.family_code}
                          </Link>
                        </td>
                        <td className="py-3.5 px-3 font-bold text-text-primary">
                          <Link href={`/admin/families/${fam.id}`} className="hover:text-primary">
                            {fam.family_name}
                          </Link>
                        </td>
                        <td className="py-3.5 px-3 text-text-secondary">{fam.family_head_name}</td>
                        <td className="py-3.5 px-3 text-text-secondary">{fam.primary_contact}</td>
                        <td className="py-3.5 px-3">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-subtle border border-border font-bold text-text-primary">
                            {count}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-text-secondary">{fam.city}</td>
                        <td className="py-3.5 px-3 text-text-muted">{fam.registration_date}</td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              fam.status === 'ACTIVE'
                                ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'
                                : 'bg-slate-500/10 text-slate-600 border border-slate-500/20'
                            }`}
                          >
                            {fam.status === 'ACTIVE' && <CheckCircle2 className="w-3 h-3" />}
                            {fam.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              href={`/admin/families/${fam.id}`}
                              title="View Family"
                              className="p-1.5 rounded-lg hover:bg-surface-subtle text-text-secondary hover:text-primary"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setEditingFamily(fam)}
                              title="Edit Family"
                              className="p-1.5 rounded-lg hover:bg-surface-subtle text-text-secondary hover:text-primary cursor-pointer"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setAddingMemberTo(fam)}
                              title="Add Member"
                              className="p-1.5 rounded-lg hover:bg-surface-subtle text-text-secondary hover:text-emerald-600 cursor-pointer"
                            >
                              <UserPlus className="w-4 h-4" />
                            </button>
                            <a
                              href={buildExportUrl('xlsx', [fam.id])}
                              title="Export Family (.xlsx)"
                              className="p-1.5 rounded-lg hover:bg-surface-subtle text-text-secondary hover:text-sky-600"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(fam)}
                              title={fam.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                              className="p-1.5 rounded-lg hover:bg-surface-subtle text-text-secondary hover:text-amber-600 cursor-pointer"
                            >
                              <Power className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(fam)}
                              title="Delete Family"
                              className="p-1.5 rounded-lg hover:bg-rose-500/10 text-text-secondary hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card Layout (No horizontal scroll) */}
          <div className="lg:hidden space-y-3">
            {paginated.map((fam) => {
              const count = fam.member_count ?? fam.members?.length ?? 0;
              return (
                <div
                  key={fam.id}
                  className="p-4 rounded-2xl border border-border bg-surface shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        aria-label={`Select ${fam.family_code}`}
                        checked={selectedIds.has(fam.id)}
                        onChange={() => toggleSelect(fam.id)}
                        className="mt-1 rounded border-border text-primary cursor-pointer"
                      />
                      <div>
                        <span className="text-[11px] font-mono font-bold text-primary">
                          {fam.family_code}
                        </span>
                        <h3 className="text-sm font-bold text-text-primary">{fam.family_name}</h3>
                        <p className="text-xs text-text-secondary">Head: {fam.family_head_name}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        fam.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-700'
                          : 'bg-slate-500/10 text-slate-600'
                      }`}
                    >
                      {fam.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-text-muted" />
                      {fam.primary_contact}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-text-muted" />
                      {fam.city}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-text-primary">
                      <Users className="w-3.5 h-3.5 text-primary" />
                      {count} members
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                    <Link
                      href={`/admin/families/${fam.id}`}
                      className="flex-1 text-center py-1.5 px-3 rounded-xl bg-primary/10 text-primary text-xs font-bold"
                    >
                      View Details
                    </Link>
                    <button
                      type="button"
                      onClick={() => setAddingMemberTo(fam)}
                      className="py-1.5 px-3 rounded-xl border border-border text-xs font-semibold text-text-primary cursor-pointer"
                    >
                      + Member
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingFamily(fam)}
                      className="py-1.5 px-3 rounded-xl border border-border text-xs font-semibold text-text-secondary cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2">
            <div className="flex items-center gap-2 text-xs text-text-secondary">
              <span>
                Showing {(page - 1) * pageSize + 1}–
                {Math.min(page * pageSize, filteredFamilies.length)} of {filteredFamilies.length}
              </span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="px-2 py-1 rounded-lg border border-border bg-surface text-xs"
              >
                <option value={10}>10 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-2 rounded-xl border border-border bg-surface hover:bg-surface-hover disabled:opacity-40 cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 text-xs font-semibold text-text-primary">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-2 rounded-xl border border-border bg-surface hover:bg-surface-hover disabled:opacity-40 cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Create / Edit Family Modal */}
      {(showCreateModal || editingFamily) && (
        <FamilyFormModal
          family={editingFamily}
          onClose={() => {
            setShowCreateModal(false);
            setEditingFamily(null);
          }}
          onSaved={() => {
            setShowCreateModal(false);
            setEditingFamily(null);
            loadData();
          }}
        />
      )}

      {/* Add Member Modal */}
      {addingMemberTo && (
        <MemberFormModal
          familyId={addingMemberTo.id}
          familyCode={addingMemberTo.family_code}
          defaultAddress={`${addingMemberTo.address}, ${addingMemberTo.city}`}
          onClose={() => setAddingMemberTo(null)}
          onSaved={() => {
            setAddingMemberTo(null);
            loadData();
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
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
                <h3 className="text-base font-bold text-text-primary">Delete Family Record?</h3>
                <p className="text-xs text-text-secondary">
                  {confirmDelete.family_code} — {confirmDelete.family_name}
                </p>
              </div>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              This will permanently remove this family and all associated member records. Consider
              deactivating the record instead if you want to preserve history.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text-secondary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteFamily(confirmDelete)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
