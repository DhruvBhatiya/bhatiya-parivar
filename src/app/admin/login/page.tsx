'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  User,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import EmailOtpVerificationCard from '@/components/auth/EmailOtpVerificationCard';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [otpStep, setOtpStep] = useState<{ maskedEmail: string; cooldown: number } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'INITIATE', username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Administrator authentication failed.');
      }

      if (data.step === 'OTP_REQUIRED') {
        setSuccess(data.message || 'Email OTP sent to registered admin email.');
        setOtpStep({
          maskedEmail: data.maskedEmail,
          cooldown: data.cooldownSeconds || 60,
        });
        return;
      }

      throw new Error('Two-step Email OTP verification is required.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'VERIFY_OTP', otp }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'OTP verification failed.');
      }
      setSuccess(data.message || 'Authenticated! Redirecting to Admin Panel...');
      window.dispatchEvent(new Event('bhatiya-auth-changed'));
      router.push(data.redirectTo || '/admin/dashboard');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async (): Promise<number> => {
    setError(null);
    setSuccess(null);
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'RESEND_OTP' }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.error || 'Failed to resend OTP.');
      return 60;
    }
    setSuccess(data.message || 'New Email OTP sent.');
    return data.cooldownSeconds || 60;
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
              Two-step verification: Username &amp; Password + Email OTP.
            </p>
          </div>

          {otpStep ? (
            <EmailOtpVerificationCard
              maskedEmail={otpStep.maskedEmail}
              initialCooldown={otpStep.cooldown}
              darkTheme
              title="Verify Admin Email OTP"
              subtitle="Enter the 6-digit OTP sent to the registered administrator email address."
              onVerify={handleVerifyOtp}
              onResend={handleResendOtp}
              onBack={() => {
                setOtpStep(null);
                setError(null);
                setSuccess(null);
              }}
              error={error}
              success={success}
              loading={loading}
            />
          ) : (
            <>
              {error && (
                <div className="p-3.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="admin-login-id" className="block text-xs font-bold text-slate-200 mb-1">
                    Administrator Username *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-login-id"
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter admin username"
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
                      autoComplete="current-password"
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
                  <span>{loading ? 'Verifying Credentials...' : 'Continue to Email OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </BlurFade>
    </div>
  );
}
