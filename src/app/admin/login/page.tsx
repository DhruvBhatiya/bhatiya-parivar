'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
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

export default function AdminLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Administrator authentication failed.');
      }
      router.push(data.redirectTo || '/admin/dashboard');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4.5rem)] py-12 px-4 sm:px-6 flex items-center justify-center bg-[#0A1524] overflow-hidden">
      <DotPattern className="opacity-20 text-[#D4A84F] [mask-image:radial-gradient(600px_circle_at_center,white,transparent)] -z-10" />

      <BlurFade inView className="max-w-md w-full">
        <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#112238] p-7 sm:p-9 shadow-2xl space-y-6 text-white">
          <BorderBeam size={140} duration={10} colorFrom="#D4A84F" colorTo="#FFFFFF" />

          <div className="text-center space-y-2">
            <div className="inline-block p-2 rounded-2xl bg-white">
              <BhatiyaLogo size="lg" variant="mark" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A84F]/20 text-[#D4A84F] text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Restricted Administrator Access</span>
              </span>
            </div>
            <h1 className="text-2xl font-black text-white">Admin Login</h1>
            <p className="text-xs text-slate-300">
              Authorized Bhatiya Parivar Administrators only.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-login-id" className="block text-xs font-bold text-slate-200 mb-1">
                Administrator Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-login-id"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@bhatiyaparivar.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-white/15 bg-[#0A1524] text-white text-sm placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-login-pw" className="block text-xs font-bold text-slate-200 mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-login-pw"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-white/15 bg-[#0A1524] text-white text-sm placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] font-black text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'Verifying...' : 'Sign In to Admin Panel'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </BlurFade>
    </div>
  );
}
