'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  Users,
  Calendar,
  Wallet,
  LogOut,
  Save,
  Clock,
  XCircle,
  CheckCircle2,
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import { YuvaCommitteeAccount } from '@/lib/portal-auth';

interface DirectoryMember {
  id: string;
  full_name: string;
  designation: string;
  is_active: boolean;
}

interface SimpleEvent {
  id: string;
  title: string;
  slug: string;
  eventDate: string;
}

export default function YuvaCommitteeDashboardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [accessGranted, setAccessGranted] = useState(false);
  const [regStatus, setRegStatus] = useState<'PENDING' | 'REJECTED' | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [committeeMember, setCommitteeMember] = useState<YuvaCommitteeAccount | null>(null);
  const [directory, setDirectory] = useState<DirectoryMember[]>([]);
  const [events, setEvents] = useState<SimpleEvent[]>([]);

  // Editable permitted fields
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/yuva-committee/dashboard', { cache: 'no-store' })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          router.replace('/yuva-committee/login');
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        if (!data.accessGranted) {
          setAccessGranted(false);
          setRegStatus(data.registrationStatus || 'PENDING');
          setStatusMessage(data.message || 'Your registration is awaiting Admin approval.');
          return;
        }
        setAccessGranted(true);
        setCommitteeMember(data.committeeMember);
        setDirectory(data.directory || []);
        setEvents(data.events || []);
        if (data.committeeMember) {
          setFullName(data.committeeMember.full_name || '');
          setMobile(data.committeeMember.mobile || '');
          setAddress(data.committeeMember.address || '');
        }
      })
      .catch(() => router.replace('/yuva-committee/login'))
      .finally(() => setLoading(false));
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/yuva-committee/dashboard', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, mobile, address }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to update profile', 'error');
        return;
      }
      setCommitteeMember(data.committeeMember);
      showToast('Committee profile updated', 'success');
    } catch {
      showToast('Error updating profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/yuva-committee/login');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-7 h-7 border-3 border-[#142B4A]/25 border-t-[#142B4A] rounded-full animate-spin" />
      </div>
    );
  }

  if (!accessGranted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div className="p-8 rounded-3xl border border-[#E2E8F0] bg-white dark:bg-card shadow-sm space-y-4">
          {regStatus === 'REJECTED' ? (
            <XCircle className="w-12 h-12 text-rose-600 mx-auto" />
          ) : (
            <Clock className="w-12 h-12 text-amber-600 mx-auto" />
          )}
          <h1 className="text-xl font-black text-[#142B4A] dark:text-white">
            {regStatus === 'REJECTED' ? 'Registration Not Approved' : 'Pending Admin Approval'}
          </h1>
          <p className="text-sm text-[#64748B]">{statusMessage}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#142B4A] text-white text-xs font-bold cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#D4A84F]" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-[#142B4A] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#D4A84F]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Yuva Committee Dashboard</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">
            Welcome, {committeeMember?.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200">
            Assigned Designation:{' '}
            <strong className="text-[#D4A84F]">{committeeMember?.designation}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4 text-[#D4A84F]" />
          <span>Logout</span>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/yuva-committee"
          className="p-5 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-card hover:border-[#D4A84F] transition-colors flex items-center gap-3"
        >
          <Users className="w-6 h-6 text-[#D4A84F]" />
          <div>
            <div className="text-sm font-black text-[#142B4A] dark:text-white">Committee Directory</div>
            <div className="text-xs text-[#64748B]">{directory.length} active members</div>
          </div>
        </Link>

        <Link
          href="/events"
          className="p-5 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-card hover:border-[#D4A84F] transition-colors flex items-center gap-3"
        >
          <Calendar className="w-6 h-6 text-[#D4A84F]" />
          <div>
            <div className="text-sm font-black text-[#142B4A] dark:text-white">Committee Events</div>
            <div className="text-xs text-[#64748B]">{events.length} active events</div>
          </div>
        </Link>

        <Link
          href="/contributions"
          className="p-5 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-card hover:border-[#D4A84F] transition-colors flex items-center gap-3"
        >
          <Wallet className="w-6 h-6 text-[#D4A84F]" />
          <div>
            <div className="text-sm font-black text-[#142B4A] dark:text-white">Contributions</div>
            <div className="text-xs text-[#64748B]">View committee contribution ledger</div>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-2 rounded-3xl border border-[#E2E8F0] bg-white dark:bg-card p-6 space-y-4"
        >
          <h2 className="text-lg font-black text-[#142B4A] dark:text-white">
            Committee Member Profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#FAF8F2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">
                Assigned Designation (Read-Only)
              </label>
              <input
                type="text"
                readOnly
                value={committeeMember?.designation || ''}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#E8EDF3]/60 text-sm text-[#64748B]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">Mobile</label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#FAF8F2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#FAF8F2] text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] font-black text-xs cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Update Profile'}</span>
          </button>
        </form>

        {/* Active Directory Preview */}
        <div className="rounded-3xl border border-[#E2E8F0] bg-white dark:bg-card p-6 space-y-4">
          <h2 className="text-lg font-black text-[#142B4A] dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-[#D4A84F]" />
            <span>Committee Directory</span>
          </h2>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {directory.slice(0, 12).map((m) => (
              <div key={m.id} className="p-2.5 rounded-xl border border-[#E8EDF3] text-xs">
                <div className="font-bold text-[#142B4A] dark:text-white">{m.full_name}</div>
                <div className="text-[11px] text-[#64748B]">{m.designation}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
