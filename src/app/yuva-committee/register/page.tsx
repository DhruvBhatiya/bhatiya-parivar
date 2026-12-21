'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import EmailOtpVerificationCard from '@/components/auth/EmailOtpVerificationCard';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';

export default function YuvaCommitteeRegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [address, setAddress] = useState('');
  const [assignedDesignation, setAssignedDesignation] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [otpStep, setOtpStep] = useState<{ maskedEmail: string; cooldown: number } | null>(null);

  useEffect(() => {
    if (!email.includes('@') && mobile.replace(/\D/g, '').length < 10) return;
    const params = new URLSearchParams();
    if (email.includes('@')) params.set('email', email.trim());
    if (mobile.replace(/\D/g, '').length >= 10) params.set('mobile', mobile.trim());

    const timer = setTimeout(() => {
      fetch(`/api/yuva-committee/auth/register?${params.toString()}`)
        .then((r) => r.json())
        .then((d) => {
          setAssignedDesignation(d.invited ? d.designation || null : null);
        })
        .catch(() => {});
    }, 350);

    return () => clearTimeout(timer);
  }, [email, mobile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/yuva-committee/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          email,
          password,
          confirm_password: confirmPassword,
          profile_photo: profilePhoto || undefined,
          address: address || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Committee registration failed.');
      }

      if (data.step === 'OTP_REQUIRED') {
        setSuccess(data.message || 'Verification OTP sent to your email.');
        setOtpStep({
          maskedEmail: data.maskedEmail || email,
          cooldown: data.cooldownSeconds || 60,
        });
        return;
      }

      setSuccess(data.message || 'Registration submitted! Redirecting...');
      setTimeout(() => {
        router.push(data.redirectTo || '/yuva-committee/dashboard');
        router.refresh();
      }, 900);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await fetch('/api/yuva-committee/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'VERIFY_OTP', otp }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'OTP verification failed.');
      }
      setSuccess(data.message || 'Email verified! Redirecting...');
      window.dispatchEvent(new Event('bhatiya-auth-changed'));
      setTimeout(() => {
        router.push(data.redirectTo || '/yuva-committee/dashboard');
        router.refresh();
      }, 800);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async (): Promise<number> => {
    setError(null);
    setSuccess(null);
    const res = await fetch('/api/yuva-committee/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'RESEND_OTP' }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.error || 'Failed to resend OTP.');
      return 60;
    }
    setSuccess(data.message || 'New OTP sent to your email.');
    return data.cooldownSeconds || 60;
  };

  return (
    <div className="relative min-h-[calc(100vh-4.5rem)] py-12 px-4 sm:px-6 flex items-center justify-center bg-[#FAF8F2] dark:bg-background overflow-hidden">
      <DotPattern className="opacity-25 [mask-image:radial-gradient(650px_circle_at_center,white,transparent)] -z-10" />

      <BlurFade inView className="max-w-xl w-full">
        <div className="relative overflow-hidden rounded-3xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-7 sm:p-10 shadow-xl space-y-6">
          <BorderBeam size={160} duration={11} colorFrom="#D4A84F" colorTo="#142B4A" />

          <div className="text-center space-y-2">
            <BhatiyaLogo size="lg" variant="mark" className="mx-auto" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A84F]/20 text-[#142B4A] dark:text-[#D4A84F] text-xs font-bold">
              <Award className="w-3.5 h-3.5 text-[#142B4A] dark:text-[#D4A84F]" />
              <span>Yuva Committee Portal</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#142B4A] dark:text-white">
              Yuva Committee Registration
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Register exclusively as a Bhatiya Parivar Yuva Committee Member.
            </p>
          </div>

          {otpStep ? (
            <EmailOtpVerificationCard
              maskedEmail={otpStep.maskedEmail}
              initialCooldown={otpStep.cooldown}
              title="Verify Yuva Committee Email"
              subtitle="Enter the 6-digit OTP sent to your email. Admin approval rules still apply after email verification."
              onVerify={handleVerifyOtp}
              onResend={handleResendOtp}
              error={error}
              success={success}
              loading={loading}
            />
          ) : (
          <>
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="yc-fullname" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="yc-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="yc-mobile" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="yc-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="yc-email" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="yc-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="yc-photo" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Profile Photo URL
                </label>
                <div className="relative">
                  <ImageIcon className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="yc-photo"
                    type="url"
                    value={profilePhoto}
                    onChange={(e) => setProfilePhoto(e.target.value)}
                    placeholder="https://..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Read-only Admin-assigned Designation */}
            <div>
              <label htmlFor="yc-designation" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Committee Designation (Admin Controlled)
              </label>
              <input
                id="yc-designation"
                type="text"
                readOnly
                value={assignedDesignation || 'Assigned by Admin upon approval'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#E8EDF3]/60 dark:bg-surface text-sm text-[#64748B] cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="yc-address" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Address (Optional)
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="yc-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City / Address"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="yc-password" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="yc-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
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

              <div>
                <label htmlFor="yc-confirm-password" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="yc-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] font-black text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'Submitting Registration...' : 'Register Yuva Committee Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-[#64748B]">
            Already registered as a Committee Member?{' '}
            <Link href="/yuva-committee/login" className="font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline">
              Yuva Committee Login
            </Link>
          </p>
          </>
          )}
        </div>
      </BlurFade>
    </div>
  );
}
