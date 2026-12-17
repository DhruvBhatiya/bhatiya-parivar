'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Landmark,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  AlertTriangle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import JobFormModal from '@/components/admin/jobs/JobFormModal';
import {
  JobCategory,
  JobDashboardStats,
  JobListing,
  JobSyncLog,
  JobSyncSettings,
} from '@/types/jobs';

type JobsSubTab = 'dashboard' | 'manage' | 'sync';

export default function JobsManagementClient() {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<JobsSubTab>('dashboard');
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [stats, setStats] = useState<JobDashboardStats | null>(null);
  const [syncSettings, setSyncSettings] = useState<JobSyncSettings | null>(null);
  const [syncLogs, setSyncLogs] = useState<JobSyncLog[]>([]);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobListing | null>(null);
  const [defaultCategory, setDefaultCategory] = useState<JobCategory>('private');

  // Manage Jobs filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | JobCategory>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Sync state
  const [syncing, setSyncing] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const loadJobsData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/jobs', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to load jobs management data', 'error');
        return;
      }
      setJobs(data.jobs || []);
      setStats(data.stats || null);
      setSyncSettings(data.syncSettings || null);
      setSyncLogs(data.syncLogs || []);
    } catch {
      showToast('Error loading jobs data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/jobs', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.success) {
          setJobs(data.jobs || []);
          setStats(data.stats || null);
          setSyncSettings(data.syncSettings || null);
          setSyncLogs(data.syncLogs || []);
        } else {
          showToast(data?.error || 'Failed to load jobs management data', 'error');
        }
      })
      .catch(() => {
        if (active) showToast('Error loading jobs data', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (categoryFilter !== 'all' && j.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && j.status !== statusFilter) return false;
      if (q) {
        const hay = [j.title, j.company_name, j.department_name, j.location, j.source_name]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, search, categoryFilter, statusFilter]);

  const pendingReviewJobs = useMemo(
    () => jobs.filter((j) => j.category === 'government' && j.status === 'draft'),
    [jobs]
  );

  const handleTogglePublish = async (job: JobListing) => {
    const nextStatus = job.status === 'published' ? 'draft' : 'published';
    try {
      const res = await fetch(`/api/admin/jobs/${job.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to update job status', 'error');
        return;
      }
      showToast(
        nextStatus === 'published' ? 'Job published to portal' : 'Job moved to draft',
        'success'
      );
      loadJobsData();
    } catch {
      showToast('Error updating job status', 'error');
    }
  };

  const handleDeleteJob = async (job: JobListing) => {
    if (!confirm(`Delete "${job.title}" permanently?`)) return;
    try {
      const res = await fetch(`/api/admin/jobs/${job.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to delete job', 'error');
        return;
      }
      showToast('Job deleted', 'success');
      loadJobsData();
    } catch {
      showToast('Error deleting job', 'error');
    }
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/admin/jobs/sync', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Sync failed', 'error');
        return;
      }
      const imported = (data.summary?.sources || []).reduce(
        (acc: number, s: { totalImported: number }) => acc + (s.totalImported || 0),
        0
      );
      showToast(`Sync completed (${imported} new notifications imported)`, 'success');
      loadJobsData();
    } catch {
      showToast('Network error during synchronization', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveSettings = async (updates: Partial<JobSyncSettings>) => {
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/jobs/sync', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to save sync settings', 'error');
        return;
      }
      setSyncSettings(data.settings);
      showToast('Sync configuration updated', 'success');
    } catch {
      showToast('Error saving sync settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const openCreateModal = (cat: JobCategory) => {
    setEditingJob(null);
    setDefaultCategory(cat);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
            { id: 'manage' as const, label: 'Manage Jobs', icon: Briefcase },
            { id: 'sync' as const, label: 'Government Job Synchronization', icon: RefreshCw },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#142B4A] text-white shadow-xs'
                    : 'bg-white dark:bg-[#112238] border border-[#E2E8F0] dark:border-border text-[#142B4A] dark:text-white hover:bg-[#FAF8F2]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#D4A84F]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openCreateModal('private')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Private Job</span>
          </button>
          <button
            type="button"
            onClick={() => openCreateModal('government')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#142B4A] hover:bg-[#1D3B61] text-white cursor-pointer"
          >
            <Landmark className="w-4 h-4 text-[#D4A84F]" />
            <span>Add Govt Notice</span>
          </button>
        </div>
      </div>

      {/* 1. DASHBOARD SUB-TAB */}
      {subTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { label: 'Total Jobs', value: stats?.totalJobs ?? 0, tone: 'navy' },
              { label: 'Government', value: stats?.governmentJobs ?? 0, tone: 'navy' },
              { label: 'Private', value: stats?.privateJobs ?? 0, tone: 'gold' },
              { label: 'Published', value: stats?.publishedJobs ?? 0, tone: 'green' },
              { label: 'Drafts', value: stats?.draftJobs ?? 0, tone: 'slate' },
              { label: 'Expired', value: stats?.expiredJobs ?? 0, tone: 'rose' },
              { label: 'Closing Soon', value: stats?.closingSoonJobs ?? 0, tone: 'amber' },
            ].map((card) => (
              <div
                key={card.label}
                className="p-4 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] space-y-1"
              >
                <div className="text-[11px] font-bold uppercase text-[#64748B]">{card.label}</div>
                <div className="text-2xl font-black text-[#142B4A] dark:text-white">
                  {loading ? '—' : card.value}
                </div>
              </div>
            ))}
          </div>

          {pendingReviewJobs.length > 0 && (
            <div className="p-5 rounded-2xl border border-amber-300 bg-amber-50/70 dark:bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-black text-[#142B4A] dark:text-white">
                  {pendingReviewJobs.length} Imported Government Job(s) Awaiting Review
                </h3>
                <p className="text-xs text-[#64748B]">
                  Review newly synced notifications in Government Job Synchronization before publishing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubTab('sync')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#142B4A] text-white hover:bg-[#1D3B61] cursor-pointer shrink-0"
              >
                Review Imported Jobs
              </button>
            </div>
          )}
        </div>
      )}

      {/* 2. MANAGE JOBS SUB-TAB */}
      {subTab === 'manage' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-xs"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | JobCategory)}
              className="px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-xs"
            >
              <option value="all">All Categories</option>
              <option value="government">Government</option>
              <option value="private">Private</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-xs"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="closed">Closed</option>
              <option value="expired">Expired</option>
            </select>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F2] dark:bg-surface border-b border-[#E2E8F0] dark:border-border text-[11px] uppercase text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-bold">Job Title</th>
                    <th className="px-4 py-3 font-bold">Category</th>
                    <th className="px-4 py-3 font-bold">Location / Deadline</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold">Links</th>
                    <th className="px-4 py-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF3] dark:divide-border">
                  {filteredJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-[#FAF8F2]/60 dark:hover:bg-surface/40">
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#142B4A] dark:text-white">{job.title}</div>
                        <div className="text-[11px] text-[#64748B]">
                          {job.category === 'government'
                            ? job.department_name || job.source_name || 'Government'
                            : job.company_name || 'Private'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            job.category === 'government'
                              ? 'bg-[#142B4A] text-white'
                              : 'bg-[#D4A84F]/20 text-[#142B4A] dark:text-[#D4A84F]'
                          }`}
                        >
                          {job.category === 'government' ? (
                            <Landmark className="w-3 h-3 text-[#D4A84F]" />
                          ) : (
                            <Building2 className="w-3 h-3" />
                          )}
                          {job.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">
                        <div>{job.location}</div>
                        <div className="text-[11px]">
                          {job.application_deadline ? `Due: ${job.application_deadline}` : 'No deadline'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            job.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800'
                              : job.status === 'draft'
                                ? 'bg-slate-100 text-slate-700'
                                : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <a
                            href={`/jobs/${job.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#142B4A] dark:text-[#D4A84F] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Page</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          {job.application_url && (
                            <a
                              href={job.application_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#2E7D5B] hover:underline inline-flex items-center gap-1"
                            >
                              <span>Apply</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(job)}
                            title={job.status === 'published' ? 'Unpublish' : 'Publish'}
                            className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#FAF8F2] text-[#142B4A] dark:text-white cursor-pointer"
                          >
                            {job.status === 'published' ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5 text-emerald-600" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingJob(job);
                              setModalOpen(true);
                            }}
                            title="Edit job"
                            className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#FAF8F2] text-[#142B4A] dark:text-white cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job)}
                            title="Delete job"
                            className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-[#C44545] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredJobs.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-[#64748B]">
                        No job listings found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. GOVERNMENT JOB SYNCHRONIZATION SUB-TAB */}
      {subTab === 'sync' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black text-[#142B4A] dark:text-white">
                  OJAS Gujarat &amp; Maru Gujarat Synchronization
                </h3>
                <p className="text-xs text-[#64748B]">
                  Last successful sync:{' '}
                  <strong>
                    {syncSettings?.last_successful_sync_at
                      ? new Date(syncSettings.last_successful_sync_at).toLocaleString('en-IN')
                      : 'Never'}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={syncing}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] shadow-xs cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Syncing Sources...' : 'Sync Now'}</span>
              </button>
            </div>

            {syncSettings && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#E8EDF3] dark:border-border text-xs">
                <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F2] dark:bg-surface border border-[#E2E8F0] dark:border-border cursor-pointer">
                  <div>
                    <div className="font-bold text-[#142B4A] dark:text-white">
                      Enable OJAS Gujarat
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate max-w-xs">
                      {syncSettings.ojas_url}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={syncSettings.ojas_enabled}
                    disabled={savingSettings}
                    onChange={(e) => handleSaveSettings({ ojas_enabled: e.target.checked })}
                    className="w-4 h-4 accent-[#142B4A]"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F2] dark:bg-surface border border-[#E2E8F0] dark:border-border cursor-pointer">
                  <div>
                    <div className="font-bold text-[#142B4A] dark:text-white">
                      Enable Maru Gujarat RSS
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate max-w-xs">
                      {syncSettings.maru_gujarat_feed_url}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={syncSettings.maru_gujarat_enabled}
                    disabled={savingSettings}
                    onChange={(e) =>
                      handleSaveSettings({ maru_gujarat_enabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#142B4A]"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F2] dark:bg-surface border border-[#E2E8F0] dark:border-border cursor-pointer">
                  <div>
                    <div className="font-bold text-[#142B4A] dark:text-white">
                      Auto-Publish Imported Jobs
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      When off, imported jobs stay Draft for Admin review
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={syncSettings.auto_publish_imported}
                    disabled={savingSettings}
                    onChange={(e) =>
                      handleSaveSettings({ auto_publish_imported: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#142B4A]"
                  />
                </label>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F2] dark:bg-surface border border-[#E2E8F0] dark:border-border">
                  <div>
                    <div className="font-bold text-[#142B4A] dark:text-white">
                      Scheduled Sync Frequency
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      Cron endpoint: /api/cron/jobs-sync
                    </div>
                  </div>
                  <select
                    value={syncSettings.sync_frequency}
                    disabled={savingSettings}
                    onChange={(e) =>
                      handleSaveSettings({
                        sync_frequency: e.target.value as JobSyncSettings['sync_frequency'],
                      })
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-bold text-[#142B4A]"
                  >
                    <option value="TWICE_DAILY">Twice Daily</option>
                    <option value="DAILY">Once Daily</option>
                    <option value="MANUAL">Manual Only</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Review Imported Draft Jobs */}
          <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#142B4A] dark:text-white">
                Imported Government Jobs Pending Review ({pendingReviewJobs.length})
              </h3>
              <button
                type="button"
                onClick={() => openCreateModal('government')}
                className="text-xs font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline cursor-pointer"
              >
                + Manual OJAS / Govt Entry
              </button>
            </div>

            {pendingReviewJobs.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No imported government jobs waiting in Draft.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pendingReviewJobs.map((job) => (
                  <div
                    key={job.id}
                    className="p-3.5 rounded-xl border border-[#E8EDF3] bg-[#FAF8F2] dark:bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#142B4A] dark:text-white truncate">
                        {job.title}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {job.source_name} • {job.qualification || 'Check notice'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingJob(job);
                          setModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-bold text-[#142B4A] cursor-pointer"
                      >
                        Review / Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(job)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Approve &amp; Publish
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Synchronization Logs */}
          <div className="rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E8EDF3] dark:border-border">
              <h3 className="text-sm font-black text-[#142B4A] dark:text-white">
                Synchronization Logs
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F2] dark:bg-surface text-[11px] uppercase text-[#64748B]">
                  <tr>
                    <th className="px-4 py-2.5">Source</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Fetched / Imported / Dupes</th>
                    <th className="px-4 py-2.5">Details / Errors</th>
                    <th className="px-4 py-2.5">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF3] dark:divide-border">
                  {syncLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5 font-bold text-[#142B4A] dark:text-white">
                        {log.source_name}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            log.sync_status === 'SUCCESS'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.sync_status === 'FAILED'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {log.sync_status === 'SUCCESS' ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <AlertTriangle className="w-3 h-3" />
                          )}
                          {log.sync_status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-[#64748B]">
                        {log.total_fetched} / +{log.total_imported} / {log.total_duplicates} dupes
                      </td>
                      <td className="px-4 py-2.5 text-[#64748B] max-w-xs truncate">
                        {log.error_message || 'Completed cleanly'}
                      </td>
                      <td className="px-4 py-2.5 text-[#64748B] whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(log.synced_at).toLocaleString('en-IN')}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {syncLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[#64748B]">
                        No synchronization runs recorded yet. Click &quot;Sync Now&quot; to run your first sync.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <JobFormModal
          initialJob={editingJob}
          defaultCategory={defaultCategory}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            showToast(editingJob ? 'Job updated' : 'Job created', 'success');
            loadJobsData();
          }}
          onError={(msg) => showToast(msg, 'error')}
        />
      )}
    </div>
  );
}
