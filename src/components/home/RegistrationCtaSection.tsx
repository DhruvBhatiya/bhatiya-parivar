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
    <section className="pt-6">
      <div>
        <BlurFade inView>
          <div className="relative overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-8 sm:p-10 text-center space-y-5">
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#D4A84F]/40">
                <Sparkles className="w-3.5 h-3.5 text-[#D4A84F]" />
                <span>Join Our Growing Parivar</span>
              </div>

              <h2
                id="join-community"
                className="scroll-mt-20 font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] tracking-tight leading-tight"
              >
                Your Family Is Part of Our Story.
              </h2>

              <p className="text-sm sm:text-base text-[#263238] max-w-xl mx-auto leading-relaxed">
                Join Bhatiya Parivar and stay connected with families, community activities, celebrations, and upcoming events.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/family/register"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold text-[#FFFFFF] bg-[#142B4A] hover:bg-[#1D3B61] transition-colors"
                >
                  <UserPlus className="w-4 h-4 text-[#D4A84F]" />
                  <span>Register Your Family</span>
                  <ArrowRight className="w-4 h-4 text-[#D4A84F]" />
                </Link>

                <Link
                  href="/family/login"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold border border-[#D4A84F] bg-[#FFFFFF] hover:bg-[#FAF8F2] text-[#142B4A] transition-colors"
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
