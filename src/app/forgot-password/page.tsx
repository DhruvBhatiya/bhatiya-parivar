'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { ShimmerButton } from '@/components/magicui/shimmer-button';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <div className="relative min-h-[calc(100vh-4.5rem)] py-16 px-4 flex items-center justify-center overflow-hidden">
      <DotPattern className="opacity-30 [mask-image:radial-gradient(550px_circle_at_center,white,transparent)] -z-10" />
      <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <BlurFade inView className="max-w-md w-full">
        <div className="relative overflow-hidden w-full p-8 rounded-3xl border border-border/80 bg-surface/95 backdrop-blur-md shadow-xl space-y-6">
          <BorderBeam size={130} duration={10} colorFrom="#142B4A" colorTo="#D4A84F" />
        <div className="text-center space-y-2">
          <BhatiyaLogo size="lg" variant="mark" className="mx-auto" />
          <h1 className="text-2xl font-black text-text-primary">Password Recovery</h1>
          <p className="text-xs text-text-secondary">
            Enter your registered email address to receive password reset instructions.
          </p>
        </div>

        {submitted ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-xs space-y-2 text-center">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-600" />
            <p className="font-bold">Password Reset Link Sent</p>
            <p className="text-[11px] leading-relaxed">
              If an account with {email} exists, password reset instructions have been dispatched.
            </p>
            <div className="pt-2">
              <Link href="/login" className="font-bold text-primary hover:underline">
                Return to Login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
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

            <ShimmerButton
              type="submit"
              className="w-full py-2.5 text-xs font-bold"
            >
              Send Reset Instructions
            </ShimmerButton>

            <div className="text-center pt-2">
              <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Member Login</span>
              </Link>
            </div>
          </form>
        )}
        </div>
      </BlurFade>
    </div>
  );
}

