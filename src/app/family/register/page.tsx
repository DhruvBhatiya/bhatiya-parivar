'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Home,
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

interface FamilyOption {
  id: string;
  family_code: string;
  family_name: string;
  city: string;
}

export default function FamilyRegisterPage() {
  const router = useRouter();
  const [families, setFamilies] = useState<FamilyOption[]>([]);
  const [familyMode, setFamilyMode] = useState<'existing' | 'new'>('existing');
  const [familyId, setFamilyId] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [otpStep, setOtpStep] = useState<{ maskedEmail: string; cooldown: number } | null>(null);

  useEffect(() => {
    fetch('/api/family/auth/register')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.families)) setFamilies(d.families);
      })
      .catch(() => {});
  }, []);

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
      const res = await fetch('/api/family/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          email: email || undefined,
          password,
          confirm_password: confirmPassword,
          family_id: familyMode === 'existing' ? familyId : undefined,
          family_name: familyMode === 'new' ? familyName : undefined,
          address,
          city,
          profile_photo: profilePhoto || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Family registration failed.');
      }

      if (data.step === 'OTP_REQUIRED') {
        setSuccess(data.message || 'Verification OTP sent to your email.');
        setOtpStep({
          maskedEmail: data.maskedEmail || email,
          cooldown: data.cooldownSeconds || 60,
        });
        return;
      }

      setSuccess(data.message || 'Registration submitted! Redirecting to Family Dashboard...');
      setTimeout(() => {
        router.push(data.redirectTo || '/family/dashboard');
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
      const res = await fetch('/api/family/auth/register', {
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
        router.push(data.redirectTo || '/family/dashboard');
        router.refresh();
      }, 700);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async (): Promise<number> => {
    setError(null);
    setSuccess(null);
    const res = await fetch('/api/family/auth/register', {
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
          <BorderBeam size={160} duration={11} colorFrom="#142B4A" colorTo="#D4A84F" />

          <div className="text-center space-y-2">
            <BhatiyaLogo size="lg" variant="mark" className="mx-auto" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#142B4A]/10 text-[#142B4A] dark:text-[#D4A84F] text-xs font-bold">
              <Home className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>Family Member Portal</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#142B4A] dark:text-white">
              Family Member Registration
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Register exclusively as a Bhatiya Parivar family member.
            </p>
          </div>

          {otpStep ? (
            <EmailOtpVerificationCard
              maskedEmail={otpStep.maskedEmail}
              initialCooldown={otpStep.cooldown}
              title="Verify Family Email"
              subtitle="Enter the 6-digit OTP sent to your registered email address to activate your Family Member account."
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
                <label htmlFor="fam-fullname" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="fam-fullname"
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
                <label htmlFor="fam-mobile" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="fam-mobile"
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
                <label htmlFor="fam-email" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="fam-email"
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
                <label htmlFor="fam-photo" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Profile Photo URL (Optional)
                </label>
                <div className="relative">
                  <ImageIcon className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="fam-photo"
                    type="url"
                    value={profilePhoto}
                    onChange={(e) => setProfilePhoto(e.target.value)}
                    placeholder="https://..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Family Selection / Creation */}
            <div className="p-4 rounded-2xl bg-[#FAF8F2] dark:bg-surface border border-[#E8EDF3] dark:border-border space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#142B4A] dark:text-white">
                  Family Record *
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFamilyMode('existing')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      familyMode === 'existing'
                        ? 'bg-[#142B4A] text-white'
                        : 'bg-white text-[#64748B] border border-[#E2E8F0]'
                    }`}
                  >
                    Select Existing Family
                  </button>
                  <button
                    type="button"
                    onClick={() => setFamilyMode('new')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      familyMode === 'new'
                        ? 'bg-[#142B4A] text-white'
                        : 'bg-white text-[#64748B] border border-[#E2E8F0]'
                    }`}
                  >
                    New Family Name
                  </button>
                </div>
              </div>

              {familyMode === 'existing' ? (
                <select
                  required
                  value={familyId}
                  onChange={(e) => setFamilyId(e.target.value)}
                  aria-label="Select Family"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card text-sm"
                >
                  <option value="">-- Choose your family --</option>
                  {families.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.family_name} ({f.family_code}) – {f.city}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  placeholder="Enter Family Name or Family Code (e.g., Bhatiya Family)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card text-sm"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fam-address" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Address *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="fam-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street / Area"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="fam-city" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  City *
                </label>
                <input
                  id="fam-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Ahmedabad / Jamnagar"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fam-password" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="fam-password"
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
                <label htmlFor="fam-confirm-password" className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="fam-confirm-password"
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
              className="w-full py-3 rounded-xl bg-[#142B4A] hover:bg-[#1D3B61] text-white font-black text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'Creating Family Account...' : 'Register Family Account'}</span>
              <ArrowRight className="w-4 h-4 text-[#D4A84F]" />
            </button>
          </form>

          <p className="text-center text-xs text-[#64748B]">
            Already registered as a Family Member?{' '}
            <Link href="/family/login" className="font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline">
              Family Member Login
            </Link>
          </p>
          </>
          )}
        </div>
      </BlurFade>
    </div>
  );
}
