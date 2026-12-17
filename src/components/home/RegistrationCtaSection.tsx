'use client';

import React from 'react';
import Link from 'next/link';
import { UserPlus, LogIn, Sparkles, ArrowRight } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { ShimmerLink } from '@/components/magicui/shimmer-button';
import { AnimatedGridPattern } from '@/components/magicui/animated-grid-pattern';

export default function RegistrationCtaSection() {
  return (
    <section className="py-20 lg:py-24 border-t border-border bg-surface/50 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <BlurFade inView>
          <div className="relative overflow-hidden rounded-3xl border border-[#D4A84F]/40 bg-gradient-to-br from-[#FAF8F2] via-white to-[#E8EDF3]/50 dark:from-[#112238] dark:via-[#142B4A] dark:to-[#0A1524] p-8 sm:p-12 lg:p-16 text-center shadow-lg">
            <AnimatedGridPattern
              numSquares={22}
              maxOpacity={0.1}
              className="[mask-image:radial-gradient(600px_circle_at_center,white,transparent)] -z-10"
            />
            <BorderBeam size={180} duration={11} colorFrom="#142B4A" colorTo="#D4A84F" />

            <div className="max-w-3xl mx-auto space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-[#142B4A]/10 text-[#142B4A] dark:text-[#D4A84F] border border-[#D4A84F]/40">
                <Sparkles className="w-3.5 h-3.5 text-[#D4A84F]" />
                <span>Join Our Growing Parivar</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-text-primary tracking-tight leading-tight">
                Your Family Is Part of Our Story.
              </h2>

              <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
                Join Bhatiya Parivar and stay connected with families, community activities, celebrations, and upcoming events.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <ShimmerLink href="/signup" className="gap-2 text-sm font-bold px-7 py-3.5">
                  <UserPlus className="w-4 h-4 text-[#D4A84F]" />
                  <span>Register Your Family</span>
                  <ArrowRight className="w-4 h-4 text-[#D4A84F]" />
                </ShimmerLink>

                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold border border-[#D4A84F] bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] shadow-xs transition-all hover:scale-[1.02]"
                >
                  <LogIn className="w-4 h-4 text-[#142B4A]" />
                  <span>Already Registered? Login</span>
                </Link>
              </div>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
