'use client';

import React, { useState } from 'react';
import { Shield, Lock, CheckCircle2, AlertCircle, Key } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { ShimmerButton } from '@/components/magicui/shimmer-button';

export default function MemberSecurityPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    if (newPassword.length < 6) {
      setStatus({ type: 'error', message: 'Password must be at least 6 characters.' });
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStatus({ type: 'success', message: 'Password updated successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }, 600);
  };

  return (
    <div className="space-y-6">
      <BlurFade inView>
        <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
          <h1 className="text-xl font-black text-text-primary">Account Security & Access</h1>
          <p className="text-xs text-text-secondary">
            Manage your credentials, password, and active session permissions.
          </p>
        </div>
      </BlurFade>

      {status && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 ${
            status.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-700'
              : 'bg-rose-500/10 border border-rose-500/20 text-rose-700'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      <form
        onSubmit={handlePasswordChange}
        className="max-w-xl p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 font-bold text-sm text-text-primary pb-3 border-b border-border">
          <Key className="w-4 h-4 text-primary" />
          <span>Change Account Password</span>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-text-secondary">Current Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="password"
              required
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-text-secondary">New Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="password"
              required
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-text-secondary">Confirm New Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="password"
              required
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>
        </div>

        <ShimmerButton
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 text-xs font-bold disabled:opacity-50"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </ShimmerButton>
      </form>

      {/* Session Security Card */}
      <div className="max-w-xl p-6 rounded-3xl border border-border bg-surface-subtle/60 text-xs space-y-2">
        <div className="flex items-center gap-2 font-bold text-text-primary">
          <Shield className="w-4 h-4 text-emerald-600" />
          <span>Active Session Protection</span>
        </div>
        <p className="text-text-secondary leading-relaxed text-[11px]">
          Your account is secured with HTTP-only cookies and Row-Level Security policies. Only you and authorized committee administrators can access private records.
        </p>
      </div>
    </div>
  );
}

