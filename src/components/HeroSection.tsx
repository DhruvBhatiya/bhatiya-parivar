'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Sparkles,
  Users,
  Heart,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { AnimatedGridPattern } from './magicui/animated-grid-pattern';
import { Particles } from './magicui/particles';
import { BlurFade } from './magicui/blur-fade';
import { ShimmerLink } from './magicui/shimmer-button';
import { BorderBeam } from './magicui/border-beam';

interface HeroSectionProps {
  onWatchLatest?: () => void;
}

interface HeroSlide {
  src: string;
  alt: string;
  badge: string;
  title: string;
  subtitle: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    src: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85',
    alt: 'Bhatiya Parivar Annual Sneh Milan & Sammelan',
    badge: 'Shree Bhatiya Parivar',
    title: 'Annual Sneh Milan & Sammelan',
    subtitle: 'Traditions • Achievers Felicitation • Devotional Ras',
  },
  {
    src: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=85',
    alt: 'Navratri Garba & Cultural Mahotsav Celebrations',
    badge: 'Cultural Mahotsav',
    title: 'Navratri Garba & Festive Nights',
    subtitle: 'Folk Dance • Traditional Attire • Family Togetherness',
  },
  {
    src: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=85',
    alt: 'Yuva Committee & Community Unity',
    badge: 'Yuva & Family Unity',
    title: 'Empowering Next Generations',
    subtitle: 'Youth Leadership • Education Support • Community Seva',
  },
  {
    src: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=85',
    alt: 'Parivar Diwali & Cultural Gatherings',
    badge: 'Heritage & Joy',
    title: 'Celebrating Milestones Together',
    subtitle: 'Diwali Milan • Birthdays • Cherished Parivar Memories',
  },
];

export default function HeroSection({ onWatchLatest: _onWatchLatest }: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const currentSlide = HERO_SLIDES[activeIndex];

  return (
    <section className="relative overflow-hidden min-h-[calc(100vh-4.5rem)] flex items-center py-12 md:py-16 lg:py-20">
      {/* Magic UI Animated Grid & Subtle Particles */}
      <AnimatedGridPattern
        numSquares={28}
        maxOpacity={0.14}
        duration={3.5}
        className="[mask-image:radial-gradient(700px_circle_at_center,white,transparent)] inset-x-0 inset-y-[-20%] h-[140%] skew-y-6 -z-20"
      />
      <Particles
        className="absolute inset-0 -z-10"
        quantity={32}
        ease={80}
        color="#D4A84F"
        size={0.7}
      />

      {/* Decorative ambient aurora gradient blooms */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[450px] bg-gradient-to-tr from-[#D4A84F]/15 via-[#142B4A]/10 to-[#E8EDF3]/30 blur-3xl pointer-events-none -z-10 rounded-full" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-[#D4A84F]/12 rounded-full blur-2xl pointer-events-none -z-10" />

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          {/* Left Column: Headline, Bio & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill Badge */}
            <BlurFade delay={0.05} inView>
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#D4A84F]/40 bg-[#FAF8F2] dark:bg-surface/85 shadow-xs backdrop-blur-md hover:border-[#D4A84F] transition-colors">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4A84F] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4A84F]"></span>
                </span>
                <span className="text-xs font-semibold text-[#142B4A] dark:text-text-secondary flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4A84F] fill-[#D4A84F]" />
                  <span>Ekta • Sanskruti • Gaurav • પરિવાર</span>
                </span>
              </div>
            </BlurFade>

            {/* Main Headline */}
            <BlurFade delay={0.12} inView>
              <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-[3.75rem] font-black tracking-tight text-text-primary leading-[1.1]">
                Bhatiya Parivar – A{' '}
                <span className="bg-gradient-to-r from-[#142B4A] via-[#1D3B61] to-[#D4A84F] dark:from-[#F8FAFC] dark:to-[#D4A84F] bg-clip-text text-transparent">
                  Connected Community
                </span>
                , Built Around Your Family.
              </h1>
            </BlurFade>

            {/* Description / Introduction */}
            <BlurFade delay={0.18} inView>
              <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Bringing families together, celebrating our traditions, connecting generations, and building a stronger community.
              </p>
            </BlurFade>

            {/* CTA Buttons */}
            <BlurFade delay={0.24} inView>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <ShimmerLink
                  href="/signup"
                  className="gap-2 font-bold text-sm"
                >
                  <UserPlus className="w-4 h-4 text-[#D4A84F]" />
                  <span>Register Your Family</span>
                  <ArrowRight className="w-4 h-4 text-[#D4A84F] transition-transform group-hover:translate-x-0.5" />
                </ShimmerLink>

                <Link
                  href="/members"
                  className="flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-xs cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#142B4A]" />
                  <span>Explore Members</span>
                </Link>

                <Link
                  href="/events"
                  className="flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-semibold bg-surface border border-[#142B4A]/25 dark:border-border text-[#142B4A] dark:text-text-primary hover:bg-[#FAF8F2] dark:hover:bg-surface-hover transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#D4A84F]" />
                  <span>Upcoming Events</span>
                </Link>
              </div>
            </BlurFade>

            {/* Trust Indicators */}
            <BlurFade delay={0.3} inView>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 max-w-2xl mx-auto lg:mx-0 border-t border-border">
                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-surface/75 border border-border/80 shadow-2xs backdrop-blur-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-semibold text-text-secondary">Verified Family Directory</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-surface/75 border border-border/80 shadow-2xs backdrop-blur-xs">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-semibold text-text-secondary">Cultural Sammelans & Events</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-surface/75 border border-border/80 shadow-2xs backdrop-blur-xs">
                  <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="text-xs font-semibold text-text-secondary">Privacy-First Community</span>
                </div>
              </div>
            </BlurFade>
          </div>

          {/* Right Column: Animated Image Slider */}
          <BlurFade delay={0.2} direction="left" inView className="lg:col-span-5 flex justify-center">
            <div
              className="relative w-full max-w-sm sm:max-w-md"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
            >
              {/* Outer decorative glowing gradient border */}
              <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-[#142B4A] via-[#D4A84F] to-[#1D3B61] opacity-25 blur-xl transition duration-1000 -z-10" />

              <div className="relative rounded-3xl border border-[#D4A84F]/30 dark:border-white/10 bg-surface/95 backdrop-blur-md p-3.5 shadow-2xl overflow-hidden">
                <BorderBeam size={140} duration={10} colorFrom="#142B4A" colorTo="#D4A84F" />
                {/* Animated Slider Viewport */}
                <div
                  className="relative aspect-4/5 rounded-2xl overflow-hidden bg-surface-subtle group"
                  role="region"
                  aria-roledescription="carousel"
                  aria-label="Bhatiya Parivar highlights slider"
                >
                  {HERO_SLIDES.map((slide, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <div
                        key={slide.src}
                        aria-hidden={!isActive}
                        className={`absolute inset-0 transition-all duration-700 ease-out motion-reduce:transition-none ${
                          isActive
                            ? 'opacity-100 scale-100 z-10'
                            : 'opacity-0 scale-105 z-0 pointer-events-none'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slide.src}
                          alt={slide.alt}
                          className={`w-full h-full object-cover object-center transition-transform duration-[4500ms] ease-linear motion-reduce:transition-none ${
                            isActive ? 'motion-safe:scale-108' : 'scale-100'
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                      </div>
                    );
                  })}

                  {/* Prev / Next Controls */}
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 hover:bg-black/65 text-white backdrop-blur-md border border-white/15 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 hover:bg-black/65 text-white backdrop-blur-md border border-white/15 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  {/* Bottom overlay badge & slide dots */}
                  <div className="absolute bottom-4 left-4 right-4 z-20 text-white space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold backdrop-blur-md">
                      <Heart className="w-3 h-3 fill-amber-300" />
                      <span>{currentSlide.badge}</span>
                    </div>
                    <div className="text-xl font-black tracking-tight leading-snug">
                      {currentSlide.title}
                    </div>
                    <p className="text-xs text-gray-200 line-clamp-1">{currentSlide.subtitle}</p>

                    {/* Slide Indicators */}
                    <div className="flex items-center gap-1.5 pt-1">
                      {HERO_SLIDES.map((slide, idx) => (
                        <button
                          key={slide.title}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                          aria-current={idx === activeIndex ? 'true' : undefined}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            idx === activeIndex
                              ? 'w-6 bg-amber-400'
                              : 'w-2 bg-white/40 hover:bg-white/70'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating badge top right */}
                <Link
                  href="/events"
                  className="absolute -top-3 -right-3 z-30 hidden sm:flex items-center gap-2.5 p-3 rounded-2xl bg-surface/95 border border-border shadow-xl backdrop-blur-md hover:border-primary/50 hover:scale-105 transition-all duration-200"
                >
                  <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-text-primary">Upcoming Events</div>
                    <div className="text-[10px] text-text-muted">View Schedule</div>
                  </div>
                </Link>

                {/* Floating badge bottom left */}
                <Link
                  href="/yuva-committee"
                  className="absolute -bottom-3 -left-3 z-30 hidden sm:flex items-center gap-2.5 p-3 rounded-2xl bg-surface/95 border border-border shadow-xl backdrop-blur-md hover:border-primary/50 hover:scale-105 transition-all duration-200"
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-text-primary">Yuva Committee</div>
                    <div className="text-[10px] text-text-muted">Youth & Community</div>
                  </div>
                </Link>
              </div>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
