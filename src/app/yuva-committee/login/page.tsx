'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';

export default function YuvaCommitteeLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/yuva-committee/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Yuva Committee login failed.');
      }
      window.dispatchEvent(new Event('bhatiya-auth-changed'));
      router.push(data.redirectTo || '/yuva-committee/dashboard');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4.5rem)] py-12 px-4 sm:px-6 flex items-center justify-center bg-[#FAF8F2] dark:bg-background overflow-hidden">
      <DotPattern className="opacity-25 [mask-image:radial-gradient(600px_circle_at_center,white,transparent)] -z-10" />

      <BlurFade inView className="max-w-md w-full">
        <div className="relative overflow-hidden rounded-3xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-7 sm:p-9 shadow-xl space-y-6">
          <BorderBeam size={140} duration={10} colorFrom="#D4A84F" colorTo="#142B4A" />

          <div className="text-center space-y-2">
            <BhatiyaLogo size="lg" variant="mark" className="mx-auto" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A84F]/20 text-[#142B4A] dark:text-[#D4A84F] text-xs font-bold">
              <Award className="w-3.5 h-3.5 text-[#142B4A] dark:text-[#D4A84F]" />
              <span>Yuva Committee Portal</span>
            </span>
            <h1 className="text-2xl font-black text-[#142B4A] dark:text-white">
              Yuva Committee Login
            </h1>
            <p className="text-xs text-[#64748B]">
              Sign in with your Yuva Committee Member mobile number or email.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="yc-login-id" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Mobile Number or Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="yc-login-id"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="9876543210 or name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="yc-login-pw" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="yc-login-pw"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-[#64748B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#142B4A]"
                />
                <span>Remember me</span>
              </label>
              <Link href="/forgot-password" className="font-semibold text-[#142B4A] dark:text-[#D4A84F] hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] font-black text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'Signing in...' : 'Login to Committee Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-[#64748B] pt-2 border-t border-[#E8EDF3]">
            New Committee Member?{' '}
            <Link href="/yuva-committee/register" className="font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline">
              Register as Yuva Committee Member
            </Link>
          </p>
        </div>
      </BlurFade>
    </div>
  );
}
