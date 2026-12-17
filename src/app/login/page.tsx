'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { ShimmerButton } from '@/components/magicui/shimmer-button';

const DEMO_ACCOUNTS = [
  {
    name: 'Bhavesh Bhatiya (President)',
    email: 'bhavesh.bhatiya@gmail.com',
    role: 'Committee President',
    id: 'user-001',
  },
  {
    name: 'Hardik Bhatiya (Treasurer)',
    email: 'hardik.bhatiya@gmail.com',
    role: 'Treasurer & Accounts',
    id: 'user-004',
  },
  {
    name: 'Ketan Bhatiya (Vice President)',
    email: 'ketan.bhatiya@gmail.com',
    role: 'Vice President',
    id: 'user-002',
  },
  {
    name: 'Ronak Bhatiya (Pending Member)',
    email: 'ronak.bhatiya@gmail.com',
    role: 'New Registrant',
    id: 'user-007',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/yuva/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'LOGIN', email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Login failed. Please check your credentials.');
      }

      router.push('/member/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoSwitch = async (memberId: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/yuva/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SWITCH_DEMO_USER', member_id: memberId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        router.push('/member/dashboard');
      }
    } catch {
      setError('Failed to switch demo account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4.5rem)] py-12 sm:py-20 px-4 sm:px-6 flex items-center justify-center overflow-hidden">
      <DotPattern className="opacity-30 [mask-image:radial-gradient(600px_circle_at_center,white,transparent)] -z-10" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <BlurFade inView className="max-w-md w-full">
        <div className="relative overflow-hidden w-full p-8 sm:p-10 rounded-3xl border border-border/80 bg-surface/95 backdrop-blur-md shadow-2xl space-y-6">
          <BorderBeam size={140} duration={10} colorFrom="#142B4A" colorTo="#D4A84F" />
        <div className="text-center space-y-2">
          <BhatiyaLogo size="lg" variant="mark" className="mx-auto" />
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary">
            Member Portal Login
          </h1>
          <p className="text-xs text-text-secondary">
            Sign in to check contribution status, pay ₹50 monthly dues, and download receipts.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary">Registered Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="email"
                required
                placeholder="name@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-text-secondary">Password</label>
              <Link href="/forgot-password" className="text-[11px] font-semibold text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              />
            </div>
          </div>

          <ShimmerButton
            type="submit"
            disabled={loading}
            className="w-full py-3 text-xs font-bold disabled:opacity-50 gap-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In to Member Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </ShimmerButton>
        </form>

        {/* Quick Demo Switcher */}
        <div className="pt-4 border-t border-border space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-text-muted uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Instant Demo Sign-In</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => handleQuickDemoSwitch(acc.id)}
                className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle hover:bg-surface hover:border-primary/40 text-left transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">
                    {acc.name}
                  </div>
                  <div className="text-[11px] text-text-muted">{acc.role}</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-surface border border-border text-primary group-hover:bg-primary group-hover:text-white transition-all">
                  Sign In
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="text-center text-xs text-text-secondary pt-2">
          New to Yuva Committee?{' '}
          <Link href="/signup" className="font-bold text-primary hover:underline">
            Register as Member
          </Link>
        </div>
        </div>
      </BlurFade>
    </div>
  );
}

