'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Home,
  Award,
  Calendar,
  Image as ImageIcon,
  Wallet,
  Cake,
  FileBarChart2,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Plus,
  RefreshCw,
  ShieldCheck,
  Clock,
  TrendingUp,
  ExternalLink,
  Trash2,
  Briefcase,
  Megaphone,
} from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import { useToast } from '@/components/Toast';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { BlurFade } from '@/components/magicui/blur-fade';
import ManageEventsTab from '@/components/admin/ManageEventsTab';
import CreateEventForm from '@/components/admin/CreateEventForm';
import EditEventModal from '@/components/admin/EditEventModal';
import FamilyManagementClient from '@/components/admin/family/FamilyManagementClient';
import BirthdayAdminTab from '@/components/admin/family/BirthdayAdminTab';
import YuvaCommitteeMembersClient from '@/components/admin/yuva/YuvaCommitteeMembersClient';
import ManageMembersTab from '@/components/admin/yuva/ManageMembersTab';
import ContributionDashboardTab from '@/components/admin/yuva/ContributionDashboardTab';
import PendingPaymentsTab from '@/components/admin/yuva/PendingPaymentsTab';
import ExpensesManagementTab from '@/components/admin/yuva/ExpensesManagementTab';
import DesignationManagementTab from '@/components/admin/yuva/DesignationManagementTab';
import FinancialLedgerAuditTab from '@/components/admin/yuva/FinancialLedgerAuditTab';
import JobsManagementClient from '@/components/admin/jobs/JobsManagementClient';
import AnnouncementsAdminTab from '@/components/admin/announcements/AnnouncementsAdminTab';
import RegistrationsApprovalTab from '@/components/admin/RegistrationsApprovalTab';
import { EventItem, Photo, YouTubeVideo } from '@/types';

type AdminSection =
  | 'dashboard'
  | 'registrations'
  | 'members'
  | 'families'
  | 'yuva-committee'
  | 'events'
  | 'create-event'
  | 'announcements'
  | 'jobs'
  | 'gallery'
  | 'contributions'
  | 'birthdays'
  | 'reports'
  | 'settings';

interface OverviewData {
  stats: {
    totalMembers: number;
    totalFamilyMembers: number;
    totalFamilies: number;
    activeCommitteeMembers: number;
    totalEvents: number;
    totalPhotos: number;
    totalContributionsCollected: number;
    pendingContributionsCount: number;
    pendingContributionsAmount: number;
    availableBalance: number;
    upcomingBirthdaysCount: number;
  };
  charts: {
    eventsByCategory: Array<{ label: string; value: number }>;
  };
  recent: {
    families: Array<{
      id: string;
      family_name: string;
      family_head_name: string;
      city: string | null;
      created_at: string;
    }>;
    events: Array<{
      id: string;
      title: string;
      slug: string;
      eventDate: string;
      status: string;
    }>;
    transactions: Array<{
      id: string;
      receipt_number: string;
      amount: number;
      payment_mode: string;
      payment_date: string;
    }>;
    birthdays: Array<{
      id: string;
      full_name: string;
      birth_date: string;
      days_until?: number;
    }>;
  };
}

const SIDEBAR_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: React.ElementType;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'registrations', label: 'Registrations', icon: ShieldCheck },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'families', label: 'Family Management', icon: Home },
  { id: 'yuva-committee', label: 'Yuva Committee', icon: Award },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'jobs', label: 'Jobs Management', icon: Briefcase },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'contributions', label: 'Contributions', icon: Wallet },
  { id: 'birthdays', label: 'Birthday Wishes', icon: Cake },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboardClient({ adminIdentifier }: { adminIdentifier: string }) {
  const router = useRouter();
  const { showToast } = useToast();

  // Collapsible Sidebar State (open/close toggle)
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  // Module data for Events & Gallery
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [contribSubTab, setContribSubTab] = useState<'dashboard' | 'pending' | 'expenses'>('dashboard');

  const loadAdminData = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const [ovRes, evRes, phRes, vidRes] = await Promise.allSettled([
        fetch('/api/admin/overview').then((r) => r.json()),
        fetch('/api/events?all=true').then((r) => r.json()),
        fetch('/api/photos').then((r) => r.json()),
        fetch('/api/youtube/videos').then((r) => r.json()),
      ]);

      if (ovRes.status === 'fulfilled' && ovRes.value?.success) {
        setOverview(ovRes.value);
      }
      if (evRes.status === 'fulfilled' && Array.isArray(evRes.value?.events)) {
        setEvents(evRes.value.events);
        setIsDriveConnected(Boolean(evRes.value?.isDriveConnected));
      }
      if (phRes.status === 'fulfilled' && Array.isArray(phRes.value?.photos)) {
        setPhotos(phRes.value.photos);
      }
      if (vidRes.status === 'fulfilled' && Array.isArray(vidRes.value?.videos)) {
        setVideos(vidRes.value.videos);
      }
    } catch {
      showToast('Failed to load dashboard metrics', 'error');
    } finally {
      setLoadingOverview(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      showToast('Logged out of Admin Panel', 'success');
      router.push('/');
      router.refresh();
    } catch {
      router.push('/');
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!confirm('Delete this photo from the gallery?')) return;
    try {
      const res = await fetch(`/api/photos/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Photo deleted', 'success');
        loadAdminData();
      } else {
        showToast(data.error || 'Failed to delete photo', 'error');
      }
    } catch {
      showToast('Error deleting photo', 'error');
    }
  };

  const activeTitle =
    activeSection === 'create-event'
      ? 'CREATE EVENT'
      : SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label.toUpperCase() || 'DASHBOARD';

  const maxCategoryValue = Math.max(
    1,
    ...(overview?.charts.eventsByCategory.map((c) => c.value) || [1])
  );

  return (
    <div className="min-h-screen flex bg-[#E8EDF3]/55 dark:bg-[#0A1524] text-[#263238] dark:text-text-primary">
      {/* Desktop Collapsible Royal Navy Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#142B4A] text-white border-r border-white/10 transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-[76px]'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          {sidebarOpen ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1 rounded-xl bg-white shrink-0">
                <BhatiyaLogo size="sm" variant="mark" />
              </div>
              <div className="truncate">
                <div className="text-sm font-black tracking-tight text-white">BHATIYA</div>
                <div className="text-[10px] font-bold tracking-widest text-[#D4A84F] uppercase">
                  Admin Panel
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto p-1 rounded-xl bg-white">
              <BhatiyaLogo size="sm" variant="mark" />
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeSection === item.id ||
              (item.id === 'events' && activeSection === 'create-event');

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                title={!sidebarOpen ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#D4A84F] text-[#142B4A] font-bold shadow-sm'
                    : 'text-slate-200 hover:bg-[#1D3B61] hover:text-white'
                } ${!sidebarOpen ? 'justify-center' : ''}`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#142B4A]' : 'text-[#D4A84F]'
                  }`}
                />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Logout Footer */}
        <div className="p-3 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={handleLogout}
            title={!sidebarOpen ? 'Logout' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-200 hover:bg-rose-500/20 hover:text-white transition-colors cursor-pointer ${
              !sidebarOpen ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileSidebarOpen(false);
          }}
        >
          <aside className="w-68 bg-[#142B4A] text-white h-full flex flex-col shadow-2xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="p-1 rounded-xl bg-white">
                  <BhatiyaLogo size="sm" variant="mark" />
                </div>
                <div>
                  <div className="text-sm font-black text-white">BHATIYA</div>
                  <div className="text-[10px] font-bold tracking-widest text-[#D4A84F] uppercase">
                    Admin Panel
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-2 rounded-lg text-slate-200 hover:bg-[#1D3B61] cursor-pointer"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeSection === item.id ||
                  (item.id === 'events' && activeSection === 'create-event');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#D4A84F] text-[#142B4A] font-bold shadow-sm'
                        : 'text-slate-200 hover:bg-[#1D3B61] hover:text-white'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#142B4A]' : 'text-[#D4A84F]'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* White Top Header */}
        <header className="h-16 bg-white dark:bg-[#112238] border-b border-[#E2E8F0] dark:border-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            {/* Desktop Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              className="hidden lg:inline-flex p-2 rounded-xl border border-[#E2E8F0] dark:border-border text-[#142B4A] dark:text-white hover:bg-[#FAF8F2] dark:hover:bg-surface-hover transition-colors cursor-pointer"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
            </button>

            {/* Mobile Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open sidebar menu"
              className="lg:hidden p-2 rounded-xl border border-[#E2E8F0] dark:border-border text-[#142B4A] dark:text-white hover:bg-[#FAF8F2] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <h1 className="text-base sm:text-lg font-black tracking-wide text-[#142B4A] dark:text-white">
              {activeTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#FAF8F2] dark:bg-surface-subtle text-[#142B4A] dark:text-[#D4A84F] border border-[#D4A84F]/40">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2E7D5B]" />
              <span>{adminIdentifier}</span>
            </span>

            <button
              type="button"
              onClick={loadAdminData}
              disabled={loadingOverview}
              className="p-2 rounded-xl border border-[#E2E8F0] dark:border-border text-[#142B4A] dark:text-white hover:bg-[#FAF8F2] transition-colors cursor-pointer"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${loadingOverview ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('create-event')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ADD EVENT</span>
              <span className="sm:hidden">ADD</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {activeSection === 'dashboard' && (
            <BlurFade inView className="space-y-6">
              {/* Row 1: 3 Visual Cards Inspired by Reference Screenshot */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Card 1: Total Contributions & Available Balance with Gold Area Curve */}
                <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      AVAILABLE FUND BALANCE
                    </span>
                    <div className="text-3xl sm:text-4xl font-black text-[#D4A84F] mt-1">
                      ₹<NumberTicker value={overview?.stats.availableBalance || 0} />
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      Total Collected: ₹{(overview?.stats.totalContributionsCollected || 0).toLocaleString('en-IN')}
                    </p>
                  </div>

                  {/* Decorative Gold Wave Chart */}
                  <div className="h-24 w-full overflow-hidden rounded-xl bg-[#FAF8F2]/60 dark:bg-surface-subtle/30 p-2">
                    <svg viewBox="0 0 300 80" className="w-full h-full" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#D4A84F" stopOpacity="0.45" />
                          <stop offset="100%" stopColor="#D4A84F" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0,70 C40,65 65,40 100,48 C135,56 165,25 200,32 C235,39 265,12 300,8 L300,80 L0,80 Z"
                        fill="url(#goldAreaGrad)"
                      />
                      <path
                        d="M0,70 C40,65 65,40 100,48 C135,56 165,25 200,32 C235,39 265,12 300,8"
                        fill="none"
                        stroke="#D4A84F"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </div>
                </div>

                {/* Card 2: Events by Category Bar Chart */}
                <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        EVENTS BY CATEGORY
                      </span>
                      <div className="text-2xl font-black text-[#142B4A] dark:text-white mt-0.5">
                        <NumberTicker value={overview?.stats.totalEvents || 0} /> Events
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#FAF8F2] text-[#142B4A] border border-[#D4A84F]/40">
                      {overview?.stats.totalPhotos || 0} Photos
                    </span>
                  </div>

                  {overview?.charts.eventsByCategory.length ? (
                    <div className="flex items-end gap-3 h-24 pt-2">
                      {overview.charts.eventsByCategory.slice(0, 6).map((item, idx) => {
                        const heightPct = Math.max(18, Math.round((item.value / maxCategoryValue) * 100));
                        return (
                          <div key={item.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                            <div
                              className={`w-full rounded-t-lg transition-all ${
                                idx % 2 === 0 ? 'bg-[#D4A84F]' : 'bg-[#142B4A]'
                              }`}
                              style={{ height: `${heightPct}%` }}
                              title={`${item.label}: ${item.value}`}
                            />
                            <span className="text-[10px] font-semibold text-[#64748B] truncate max-w-full">
                              {item.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="h-24 flex items-center justify-center text-xs text-[#64748B] bg-[#FAF8F2]/60 rounded-xl">
                      No event categories recorded yet.
                    </div>
                  )}
                </div>

                {/* Card 3: Recent Activity Feed */}
                <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      RECENT ACTIVITY
                    </span>
                    <Clock className="w-4 h-4 text-[#D4A84F]" />
                  </div>

                  <div className="space-y-3">
                    {overview?.recent.transactions.slice(0, 3).map((txn) => (
                      <div key={txn.id} className="flex items-center justify-between text-xs pb-2.5 border-b border-[#E2E8F0]/70 last:border-0 last:pb-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#FAF8F2] border border-[#D4A84F]/40 flex items-center justify-center text-[#142B4A] shrink-0">
                            <Wallet className="w-3.5 h-3.5 text-[#D4A84F]" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-[#142B4A] dark:text-white truncate">
                              {txn.receipt_number}
                            </div>
                            <div className="text-[10px] text-[#64748B]">
                              {new Date(txn.payment_date).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <span className="font-bold text-[#2E7D5B] shrink-0">+₹{txn.amount}</span>
                      </div>
                    ))}
                    {(!overview || overview.recent.transactions.length === 0) && (
                      <p className="text-xs text-[#64748B] py-4 text-center">
                        No recent transactions recorded.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Row 2: 5 Real-Data KPI Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="p-5 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Total Members
                  </span>
                  <div className="text-2xl font-black text-[#142B4A] dark:text-white">
                    <NumberTicker value={overview?.stats.totalMembers || 0} />
                  </div>
                  <span className="text-[11px] text-[#64748B]">Families + Committee</span>
                </div>

                <div className="p-5 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Registered Families
                  </span>
                  <div className="text-2xl font-black text-[#142B4A] dark:text-white">
                    <NumberTicker value={overview?.stats.totalFamilies || 0} />
                  </div>
                  <span className="text-[11px] text-[#64748B]">
                    {overview?.stats.totalFamilyMembers || 0} family members
                  </span>
                </div>

                <div className="p-5 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Active Yuva Committee
                  </span>
                  <div className="text-2xl font-black text-[#D4A84F]">
                    <NumberTicker value={overview?.stats.activeCommitteeMembers || 0} />
                  </div>
                  <span className="text-[11px] text-[#2E7D5B] font-semibold">Supabase Registry</span>
                </div>

                <div className="p-5 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Pending Dues
                  </span>
                  <div className="text-2xl font-black text-[#C44545]">
                    ₹<NumberTicker value={overview?.stats.pendingContributionsAmount || 0} />
                  </div>
                  <span className="text-[11px] text-[#64748B]">
                    {overview?.stats.pendingContributionsCount || 0} pending items
                  </span>
                </div>

                <div className="p-5 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs space-y-1 col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Upcoming Birthdays
                  </span>
                  <div className="text-2xl font-black text-[#142B4A] dark:text-white">
                    <NumberTicker value={overview?.stats.upcomingBirthdaysCount || 0} />
                  </div>
                  <span className="text-[11px] text-[#D4A84F] font-semibold">Today & Next 7 Days</span>
                </div>
              </div>

              {/* Row 3: Recent Families & Upcoming Birthdays */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-black uppercase tracking-wide text-[#142B4A] dark:text-white">
                      Recent Families
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('families')}
                      className="text-xs font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline cursor-pointer"
                    >
                      Manage All
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {overview?.recent.families.length ? (
                      overview.recent.families.map((fam) => (
                        <div
                          key={fam.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8F2] dark:bg-surface-subtle/50 border border-[#E2E8F0]/70 text-xs"
                        >
                          <div>
                            <div className="font-bold text-[#142B4A] dark:text-white">
                              {fam.family_name}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              Head: {fam.family_head_name}
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold text-[#64748B]">
                            {fam.city || '—'}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#64748B] py-4 text-center">No families registered yet.</p>
                    )}
                  </div>
                </div>

                <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-[#112238] shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-black uppercase tracking-wide text-[#142B4A] dark:text-white">
                      Birthday Celebrations
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('birthdays')}
                      className="text-xs font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline cursor-pointer"
                    >
                      Open Birthday Admin
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {overview?.recent.birthdays.length ? (
                      overview.recent.birthdays.map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8F2] dark:bg-surface-subtle/50 border border-[#E2E8F0]/70 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <Cake className="w-4 h-4 text-[#D4A84F]" />
                            <span className="font-bold text-[#142B4A] dark:text-white">
                              {b.full_name}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-[#2E7D5B]">
                            {b.days_until === 0 ? 'Today' : b.birth_date}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#64748B] py-4 text-center">
                        No upcoming birthdays in the next 7 days.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </BlurFade>
          )}

          {activeSection === 'members' && <ManageMembersTab />}
          {activeSection === 'families' && <FamilyManagementClient />}
          {activeSection === 'yuva-committee' && <YuvaCommitteeMembersClient />}
          {activeSection === 'events' && (
            <ManageEventsTab
              events={events}
              onEditEvent={(ev) => setEditingEvent(ev)}
              onRefresh={loadAdminData}
              onCreateNew={() => setActiveSection('create-event')}
            />
          )}
          {activeSection === 'create-event' && (
            <CreateEventForm
              isDriveConnected={isDriveConnected}
              onSuccess={() => {
                loadAdminData();
                setActiveSection('events');
              }}
            />
          )}
          {activeSection === 'announcements' && <AnnouncementsAdminTab />}
          {activeSection === 'jobs' && <JobsManagementClient />}
          {activeSection === 'registrations' && <RegistrationsApprovalTab />}
          {activeSection === 'gallery' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-[#112238] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-black text-[#142B4A] dark:text-white">
                    Gallery & Media Library ({photos.length} Photos • {videos.length} Videos)
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Manage uploaded community photos and YouTube event videos.
                  </p>
                </div>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#D4A84F] text-[#142B4A]"
                >
                  <span>Open Full Upload Studio</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-2xl border border-[#E2E8F0] bg-white dark:bg-[#112238] overflow-hidden shadow-xs flex flex-col"
                  >
                    <div className="aspect-video bg-surface-subtle overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.url} alt={photo.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#142B4A] dark:text-white truncate">
                          {photo.title}
                        </div>
                        <div className="text-[10px] text-[#64748B]">{photo.category}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="p-1.5 rounded-lg text-[#C44545] hover:bg-rose-500/10 cursor-pointer"
                        title="Delete photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {photos.length === 0 && (
                  <div className="col-span-full p-10 rounded-2xl border border-dashed border-[#E2E8F0] bg-white text-center text-xs text-[#64748B]">
                    No photos uploaded yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'contributions' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'dashboard', label: 'Contributions Overview', icon: Wallet },
                  { id: 'pending', label: 'Pending Dues & Reminders', icon: Clock },
                  { id: 'expenses', label: 'Expenses', icon: TrendingUp },
                ].map((sub) => {
                  const SubIcon = sub.icon;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setContribSubTab(sub.id as 'dashboard' | 'pending' | 'expenses')}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        contribSubTab === sub.id
                          ? 'bg-[#142B4A] text-white'
                          : 'bg-white border border-[#E2E8F0] text-[#142B4A] hover:bg-[#FAF8F2]'
                      }`}
                    >
                      <SubIcon className="w-3.5 h-3.5 text-[#D4A84F]" />
                      <span>{sub.label}</span>
                    </button>
                  );
                })}
              </div>
              {contribSubTab === 'dashboard' && <ContributionDashboardTab />}
              {contribSubTab === 'pending' && <PendingPaymentsTab />}
              {contribSubTab === 'expenses' && <ExpensesManagementTab />}
            </div>
          )}

          {activeSection === 'birthdays' && <BirthdayAdminTab />}
          {activeSection === 'reports' && <FinancialLedgerAuditTab />}
          {activeSection === 'settings' && (
            <div className="space-y-6">
              <DesignationManagementTab />
              <div className="p-6 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-[#112238] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-black text-[#142B4A] dark:text-white">
                    Google Drive & YouTube OAuth Settings
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Manage Google Drive cloud folder integration and YouTube upload credentials.
                  </p>
                </div>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#142B4A] text-white hover:bg-[#1D3B61]"
                >
                  <span>Open OAuth Studio</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#D4A84F]" />
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>

      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onUpdated={() => {
            setEditingEvent(null);
            loadAdminData();
          }}
        />
      )}
    </div>
  );
}
