'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  X,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import { BorderBeam } from '@/components/magicui/border-beam';

interface LoginDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function LoginDialog({ open, onClose }: LoginDialogProps) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'MEMBER' | 'ADMIN'>('MEMBER');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim()) {
      setError('Please enter your registered email or mobile number.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          role,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      onClose();
      router.push(data.redirectTo || (data.role === 'ADMIN' ? '/admin/dashboard' : '/member/dashboard'));
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0A1524]/65 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white dark:bg-[#112238] p-7 sm:p-8 shadow-2xl overflow-hidden space-y-5"
          >
            <BorderBeam size={140} duration={10} colorFrom="#142B4A" colorTo="#D4A84F" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close login dialog"
              className="absolute top-4 right-4 p-2 rounded-xl border border-[#E2E8F0] dark:border-border text-[#64748B] hover:text-[#142B4A] hover:bg-[#FAF8F2] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2 pt-1">
              <BhatiyaLogo size="lg" variant="mark" className="mx-auto" />
              <h2
                id="login-dialog-title"
                className="text-2xl font-black text-[#142B4A] dark:text-white tracking-tight"
              >
                Portal Sign In
              </h2>
              <p className="text-xs text-[#64748B]">
                Sign in with your Bhatiya Parivar credentials. Role access is verified against your account.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-2xl bg-[#FEF2F2] border border-[#C44545]/30 text-[#C44545] text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selector */}
              <div className="space-y-1.5">
                <label
                  htmlFor="login-role"
                  className="text-xs font-bold text-[#142B4A] dark:text-slate-200 block"
                >
                  Sign In As
                </label>
                <div className="relative">
                  {role === 'ADMIN' ? (
                    <ShieldCheck className="w-4 h-4 text-[#D4A84F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  ) : (
                    <UserCheck className="w-4 h-4 text-[#142B4A] dark:text-[#D4A84F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                  <select
                    id="login-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'MEMBER' | 'ADMIN')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-surface-subtle text-xs font-semibold text-[#142B4A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#142B4A]/30 focus:border-[#142B4A] cursor-pointer"
                  >
                    <option value="MEMBER">Member</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
              </div>

              {/* Email or Mobile */}
              <div className="space-y-1.5">
                <label
                  htmlFor="login-identifier"
                  className="text-xs font-bold text-[#142B4A] dark:text-slate-200 block"
                >
                  Email or Mobile Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    placeholder={role === 'ADMIN' ? 'admin@bhatiyaparivar.com' : 'email@example.com or mobile'}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-surface-subtle text-xs text-[#263238] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#142B4A]/30 focus:border-[#142B4A]"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="text-xs font-bold text-[#142B4A] dark:text-slate-200"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    onClick={onClose}
                    className="text-[11px] font-semibold text-[#142B4A] dark:text-[#D4A84F] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-surface-subtle text-xs text-[#263238] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#142B4A]/30 focus:border-[#142B4A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#142B4A] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#142B4A] hover:bg-[#1D3B61] shadow-md shadow-[#142B4A]/20 disabled:opacity-50 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In as {role === 'ADMIN' ? 'Admin' : 'Member'}</span>
                    <ArrowRight className="w-4 h-4 text-[#D4A84F]" />
                  </>
                )}
              </button>
            </form>

            <div className="text-center text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0] dark:border-border">
              New family?{' '}
              <Link
                href="/signup"
                onClick={onClose}
                className="font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline"
              >
                Register Your Family
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
