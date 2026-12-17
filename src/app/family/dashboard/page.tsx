'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Home,
  Users,
  Calendar,
  Briefcase,
  Image as ImageIcon,
  LogOut,
  Save,
  Clock,
  XCircle,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import { FamilyMemberAccount } from '@/lib/portal-auth';

interface FamilyDetails {
  id: string;
  family_code: string;
  family_name: string;
  family_head_name: string;
  city: string;
  address: string;
  primary_contact: string;
}

interface FamilyPeer {
  id: string;
  full_name: string;
  relationship_to_head: string;
  member_role: string;
  occupation: string | null;
  education: string | null;
}

interface SimpleEvent {
  id: string;
  title: string;
  slug: string;
  eventDate: string;
  location?: string;
}

interface SimpleJob {
  id: string;
  title: string;
  slug: string;
  category: string;
  location: string;
}

export default function FamilyDashboardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [accessGranted, setAccessGranted] = useState(false);
  const [regStatus, setRegStatus] = useState<'PENDING' | 'REJECTED' | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [member, setMember] = useState<FamilyMemberAccount | null>(null);
  const [family, setFamily] = useState<FamilyDetails | null>(null);
  const [familyMembers, setFamilyMembers] = useState<FamilyPeer[]>([]);
  const [events, setEvents] = useState<SimpleEvent[]>([]);
  const [jobs, setJobs] = useState<SimpleJob[]>([]);

  // Editable profile fields
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [occupation, setOccupation] = useState('');
  const [education, setEducation] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/family/dashboard', { cache: 'no-store' })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          router.replace('/family/login');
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
        setMember(data.member);
        setFamily(data.family);
        setFamilyMembers(data.familyMembers || []);
        setEvents(data.events || []);
        setJobs(data.jobs || []);
        if (data.member) {
          setFullName(data.member.full_name || '');
          setAddress(data.member.address || '');
          setOccupation(data.member.occupation || '');
          setEducation(data.member.education || '');
        }
      })
      .catch(() => router.replace('/family/login'))
      .finally(() => setLoading(false));
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/family/dashboard', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          address,
          occupation,
          education,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to update profile', 'error');
        return;
      }
      setMember(data.member);
      showToast('Family profile updated', 'success');
    } catch {
      showToast('Error updating profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/family/login');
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
            <span>Family Member Dashboard</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">Welcome, {member?.full_name}</h1>
          <p className="text-xs sm:text-sm text-slate-200">
            {family ? `${family.family_name} (${family.family_code}) • ${family.city}` : 'Bhatiya Parivar Family Member'}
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

      {/* Quick Community Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/events"
          className="p-5 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-card hover:border-[#D4A84F] transition-colors flex items-center gap-3"
        >
          <Calendar className="w-6 h-6 text-[#D4A84F]" />
          <div>
            <div className="text-sm font-black text-[#142B4A] dark:text-white">Events &amp; Sammelan</div>
            <div className="text-xs text-[#64748B]">{events.length} upcoming/recent events</div>
          </div>
        </Link>

        <Link
          href="/gallery"
          className="p-5 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-card hover:border-[#D4A84F] transition-colors flex items-center gap-3"
        >
          <ImageIcon className="w-6 h-6 text-[#D4A84F]" />
          <div>
            <div className="text-sm font-black text-[#142B4A] dark:text-white">Photo Gallery</div>
            <div className="text-xs text-[#64748B]">Browse community memories</div>
          </div>
        </Link>

        <Link
          href="/jobs"
          className="p-5 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-card hover:border-[#D4A84F] transition-colors flex items-center gap-3"
        >
          <Briefcase className="w-6 h-6 text-[#D4A84F]" />
          <div>
            <div className="text-sm font-black text-[#142B4A] dark:text-white">Jobs &amp; Careers</div>
            <div className="text-xs text-[#64748B]">{jobs.length} latest opportunities</div>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Permitted Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-2 rounded-3xl border border-[#E2E8F0] bg-white dark:bg-card p-6 space-y-4"
        >
          <h2 className="text-lg font-black text-[#142B4A] dark:text-white">
            My Family Member Profile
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
              <label className="block text-xs font-bold text-[#64748B] mb-1">Member Code</label>
              <input
                type="text"
                readOnly
                value={member?.member_code || ''}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#E8EDF3]/60 text-sm text-[#64748B]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">Occupation</label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#FAF8F2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">Education</label>
              <input
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#FAF8F2] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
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

        {/* Family Details & Members */}
        <div className="rounded-3xl border border-[#E2E8F0] bg-white dark:bg-card p-6 space-y-4">
          <h2 className="text-lg font-black text-[#142B4A] dark:text-white flex items-center gap-2">
            <Home className="w-5 h-5 text-[#D4A84F]" />
            <span>My Family</span>
          </h2>
          {family && (
            <div className="p-3.5 rounded-2xl bg-[#FAF8F2] text-xs space-y-1">
              <div className="font-bold text-[#142B4A]">{family.family_name}</div>
              <div className="text-[#64748B]">Head: {family.family_head_name}</div>
              <div className="text-[#64748B] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#D4A84F]" />
                <span>{family.city}</span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="text-xs font-bold text-[#64748B] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>Family Members ({familyMembers.length})</span>
            </div>
            {familyMembers.map((fm) => (
              <div key={fm.id} className="p-2.5 rounded-xl border border-[#E8EDF3] text-xs">
                <div className="font-bold text-[#142B4A] dark:text-white">{fm.full_name}</div>
                <div className="text-[11px] text-[#64748B]">
                  {fm.relationship_to_head} • {fm.member_role}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
