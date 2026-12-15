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
} from 'lucide-react';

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
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
      {/* Decorative ambient aurora gradient blooms */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[450px] bg-gradient-to-tr from-amber-500/20 via-orange-500/15 to-rose-500/20 blur-3xl pointer-events-none -z-10 rounded-full" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-orange-500/10 rounded-full blur-2xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Headline, Bio & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-orange-500/25 bg-surface/80 shadow-xs backdrop-blur-md hover:border-orange-500/40 transition-colors">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              <span className="text-xs font-semibold text-text-secondary flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-orange-600 fill-orange-600" />
                <span>Ekta • Sanskruti • Gaurav • પરિવાર</span>
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-text-primary leading-[1.12]">
              Uniting Generations of{' '}
              <span className="bg-gradient-to-r from-orange-600 via-rose-600 to-amber-600 bg-clip-text text-transparent">
                Bhatiya Parivar
              </span>{' '}
              in Culture & Love.
            </h1>

            {/* Description / Introduction */}
            <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Welcome to the official digital portal of Bhatiya Parivar. Join our annual sammelans, cherish community photo galleries, watch cultural video highlights, and celebrate the bonds that bring our families together.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="/events"
                className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-bold text-white bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 hover:from-orange-700 hover:via-amber-700 hover:to-rose-700 shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Calendar className="w-4 h-4 text-white" />
                <span>Explore Events & Sammelan</span>
                <ArrowRight className="w-4 h-4 text-white/80" />
              </Link>

              <Link
                href="/yuva-committee"
                className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-semibold bg-surface/90 border border-border text-text-primary hover:bg-surface-hover hover:border-primary/40 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-xs backdrop-blur-md"
              >
                <Users className="w-4 h-4 text-primary" />
                <span>Yuva Committee</span>
              </Link>
            </div>

            {/* Community Metrics / Stats */}
            <div className="grid grid-cols-3 gap-3 pt-6 max-w-lg mx-auto lg:mx-0 border-t border-border">
              <div className="p-3.5 rounded-2xl bg-surface/60 border border-border/80 shadow-2xs backdrop-blur-xs">
                <div className="text-2xl font-black text-text-primary">5,000+</div>
                <div className="text-xs font-medium text-text-muted mt-0.5">Parivar Members</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface/60 border border-border/80 shadow-2xs backdrop-blur-xs">
                <div className="text-2xl font-black text-text-primary">25+</div>
                <div className="text-xs font-medium text-text-muted mt-0.5">Annual Sammelans</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface/60 border border-border/80 shadow-2xs backdrop-blur-xs">
                <div className="text-2xl font-black bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Drive Cloud</div>
                <div className="text-xs font-medium text-text-muted mt-0.5">Automatic Sync</div>
              </div>
            </div>
          </div>

          {/* Right Column: Animated Image Slider */}
          <div className="lg:col-span-5 flex justify-center">
            <div
              className="relative w-full max-w-sm sm:max-w-md"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
            >
              {/* Outer decorative glowing gradient border */}
              <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 opacity-30 blur-xl transition duration-1000 -z-10" />

              <div className="relative rounded-3xl border border-white/20 dark:border-white/10 bg-surface/95 backdrop-blur-md p-3.5 shadow-2xl">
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
          </div>
        </div>
      </div>
    </section>
  );
}
