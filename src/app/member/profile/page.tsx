'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  Camera,
  CheckCircle2,
  AlertCircle,
  Save,
  ShieldCheck,
  Calendar,
  Award,
} from 'lucide-react';
import { MemberProfile } from '@/types/yuva';
import { BlurFade } from '@/components/magicui/blur-fade';
import { ShimmerButton } from '@/components/magicui/shimmer-button';

export default function MemberProfilePage() {
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [showContactPublic, setShowContactPublic] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch('/api/yuva/auth');
        const data = await res.json();
        if (data.member) {
          setMember(data.member);
          setFullName(data.member.full_name || '');
          setMobile(data.member.mobile || '');
          setAddress(data.member.address || '');
          setBio(data.member.bio || '');
          setProfileImage(data.member.profile_image || '');
          setShowContactPublic(data.member.show_contact_public || false);
        }
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch(`/api/yuva/members/${member.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          address,
          bio,
          profile_image: profileImage,
          show_contact_public: showContactPublic,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update profile');
      }

      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      setMember(data.member);
    } catch (err: any) {
      setMessage({ text: err.message || 'Error saving changes.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-text-muted">
        Loading profile details...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BlurFade inView>
        <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
          <h1 className="text-xl font-black text-text-primary">Member Profile & Settings</h1>
          <p className="text-xs text-text-secondary">
            Update your public profile, contact details, and biography. Sensitive committee fields (designation, approval status) can only be updated by authorized administrators.
          </p>
        </div>
      </BlurFade>

      {message && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-700'
              : 'bg-rose-500/10 border border-rose-500/20 text-rose-700'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Read-Only Committee Identifiers */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-5 rounded-3xl border border-border bg-surface-subtle/50">
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Member Code</span>
          <div className="text-xs font-mono font-bold text-primary flex items-center gap-1">
            <span>{member?.member_code}</span>
            <Lock className="w-3 h-3 text-text-muted" />
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Designation</span>
          <div className="text-xs font-bold text-text-primary flex items-center gap-1">
            <span>{member?.designation?.name || 'Executive Member'}</span>
            <Lock className="w-3 h-3 text-text-muted" />
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Joining Date</span>
          <div className="text-xs font-semibold text-text-secondary flex items-center gap-1">
            <span>{member?.joining_date}</span>
            <Lock className="w-3 h-3 text-text-muted" />
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Approval Status</span>
          <div className="text-xs font-bold text-emerald-600 flex items-center gap-1">
            <span>{member?.membership_status}</span>
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* Profile Edit Form */}
      <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-border">
          <div className="relative w-24 h-24 rounded-3xl overflow-hidden border-2 border-border shadow-md bg-surface-subtle shrink-0">
            <img
              src={
                profileImage ||
                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
              }
              alt={fullName}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-2 flex-1 w-full">
            <label className="text-xs font-semibold text-text-secondary block">
              Profile Photo URL
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
            <span className="text-[11px] text-text-muted block">
              Direct photo URL or Supabase storage image link.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary">Email Address (Locked)</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="email"
                disabled
                value={member?.email || ''}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-muted cursor-not-allowed"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary">Mobile Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary">Residential City / Address</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-text-secondary">Biography & Committee Role</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>

          <div className="sm:col-span-2 p-4 rounded-2xl bg-surface-subtle border border-border flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-text-primary block">
                Show Mobile & Address on Public Profile
              </span>
              <span className="text-[11px] text-text-muted">
                When disabled, your phone number and address are kept strictly private.
              </span>
            </div>
            <input
              type="checkbox"
              checked={showContactPublic}
              onChange={(e) => setShowContactPublic(e.target.checked)}
              className="w-4 h-4 text-primary rounded border-border focus:ring-primary cursor-pointer"
            />
          </div>
        </div>

        <ShimmerButton
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 text-xs font-bold gap-2 disabled:opacity-50"
        >
          {saving ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </>
          )}
        </ShimmerButton>
      </form>
    </div>
  );
}

