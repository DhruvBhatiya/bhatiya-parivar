'use client';

import React, { useEffect, useState } from 'react';
import { Mail, ShieldCheck, RefreshCw, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

interface EmailOtpVerificationCardProps {
  maskedEmail: string;
  initialCooldown?: number;
  darkTheme?: boolean;
  title?: string;
  subtitle?: string;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<number | void>;
  onBack?: () => void;
  error?: string | null;
  success?: string | null;
  loading?: boolean;
}

export default function EmailOtpVerificationCard({
  maskedEmail,
  initialCooldown = 60,
  darkTheme = false,
  title = 'Verify Your Email Address',
  subtitle = 'Enter the 6-digit verification code sent to your email.',
  onVerify,
  onResend,
  onBack,
  error,
  success,
  loading = false,
}: EmailOtpVerificationCardProps) {
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(initialCooldown);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    setCooldown(initialCooldown);
  }, [initialCooldown]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || otp.trim().length !== 6) return;
    await onVerify(otp.trim());
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending || loading) return;
    setResending(true);
    try {
      const nextCooldown = await onResend();
      setCooldown(typeof nextCooldown === 'number' ? nextCooldown : 60);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center space-y-2">
        <div
          className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${
            darkTheme ? 'bg-[#D4A84F]/20 text-[#D4A84F]' : 'bg-[#FAF8F2] text-[#142B4A] border border-[#D4A84F]/40'
          }`}
        >
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className={`text-xl font-black ${darkTheme ? 'text-white' : 'text-[#142B4A]'}`}>
          {title}
        </h2>
        <p className={`text-xs ${darkTheme ? 'text-slate-300' : 'text-text-secondary'}`}>
          {subtitle}
        </p>
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
            darkTheme
              ? 'bg-[#0A1524] border border-white/15 text-[#D4A84F]'
              : 'bg-[#FAF8F2] border border-[#EAEAEA] text-[#142B4A]'
          }`}
        >
          <Mail className="w-3.5 h-3.5 text-[#D4A84F]" />
          <span>{maskedEmail}</span>
        </div>
      </div>

      {error && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            darkTheme
              ? 'bg-rose-500/20 border border-rose-400/40 text-rose-200'
              : 'bg-rose-50 border border-rose-200 text-rose-700'
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            darkTheme
              ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
              : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="otp-code-input"
            className={`block text-xs font-bold mb-1.5 ${darkTheme ? 'text-slate-200' : 'text-[#142B4A]'}`}
          >
            6-Digit Verification OTP *
          </label>
          <input
            id="otp-code-input"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="Enter 6-digit code"
            className={`w-full px-4 py-3 rounded-xl border text-center text-lg font-bold tracking-[0.4em] focus:outline-none focus:ring-2 ${
              darkTheme
                ? 'border-white/15 bg-[#0A1524] text-white placeholder:text-slate-500 placeholder:tracking-normal placeholder:text-sm focus:ring-[#D4A84F]/40'
                : 'border-[#EAEAEA] bg-white text-[#142B4A] placeholder:text-slate-400 placeholder:tracking-normal placeholder:text-sm focus:ring-[#D4A84F]/40'
            }`}
          />
        </div>

        <button
          type="submit"
          disabled={loading || otp.length !== 6}
          className="w-full py-3 rounded-xl bg-[#D4A84F] text-[#142B4A] text-sm font-black hover:bg-[#c59a42] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          <span>{loading ? 'Verifying OTP...' : 'Verify & Continue'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="flex items-center justify-between text-xs pt-1">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending || loading}
          className={`inline-flex items-center gap-1.5 font-semibold disabled:opacity-50 cursor-pointer ${
            darkTheme ? 'text-[#D4A84F] hover:underline' : 'text-[#142B4A] hover:underline'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
          <span>
            {cooldown > 0 ? `Resend OTP in ${cooldown}s` : resending ? 'Sending...' : 'Resend OTP'}
          </span>
        </button>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            disabled={loading}
            className={`font-semibold hover:underline cursor-pointer ${
              darkTheme ? 'text-slate-300' : 'text-text-secondary'
            }`}
          >
            Back
          </button>
        )}
      </div>
    </div>
  );
}
