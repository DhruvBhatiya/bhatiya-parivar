'use client';

import React, { useEffect, useState } from 'react';
import { Lock, Shield, ArrowRight } from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import { useToast } from '@/components/Toast';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { ShimmerButton } from '@/components/magicui/shimmer-button';

export default function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/admin/auth')
      .then((r) => r.json())
      .then((d) => setAuthenticated(Boolean(d.authenticated)))
      .catch(() => setAuthenticated(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAuthenticated(true);
        showToast('Admin access granted', 'success');
      } else {
        showToast(data.error || 'Invalid password', 'error');
      }
    } catch {
      showToast('Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (authenticated === null) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-64 rounded-3xl border border-border bg-surface animate-pulse" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="relative min-h-[75vh] flex items-center justify-center px-4 py-12 overflow-hidden">
        <DotPattern className="opacity-25 [mask-image:radial-gradient(550px_circle_at_center,white,transparent)] -z-10" />
        <BlurFade inView className="w-full max-w-md">
          <div className="relative overflow-hidden w-full p-8 rounded-3xl border border-border/80 bg-surface/95 backdrop-blur-md shadow-xl space-y-6">
            <BorderBeam size={130} duration={10} colorFrom="#142B4A" colorTo="#D4A84F" />
          <div className="flex flex-col items-center text-center space-y-3">
            <BhatiyaLogo size="lg" variant="mark" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Access Required</span>
            </div>
            <h1 className="text-xl font-black text-text-primary">Bhatiya Parivar Admin</h1>
            <p className="text-xs text-text-secondary">
              Sign in with your Admin Studio password to manage family records and bulk imports.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-pass" className="text-xs font-semibold text-text-secondary">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
                />
              </div>
            </div>

            <ShimmerButton
              type="submit"
              disabled={loading}
              className="w-full gap-2 py-2.5 px-4 text-sm font-bold disabled:opacity-60"
            >
              <span>{loading ? 'Verifying...' : 'Unlock Family Management'}</span>
              <ArrowRight className="w-4 h-4" />
            </ShimmerButton>
          </form>
          </div>
        </BlurFade>
      </div>
    );
  }

  return <>{children}</>;
}
