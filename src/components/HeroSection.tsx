'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Home, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { BorderBeam } from './magicui/border-beam';
import { useLanguage } from '@/i18n/LanguageContext';

interface HeroSlide {
  src: string;
  alt: string;
  badge: string;
  title: string;
  subtitle: string;
}

export default function HeroSection() {
  const { messages } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const HERO_SLIDES: HeroSlide[] = [
    {
      src: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=85',
      alt: 'Bhatiya Parivar Annual Sneh Milan & Sammelan',
      badge: messages.home.slides.s2Badge,
      title: messages.home.slides.s2Title,
      subtitle: messages.home.slides.s2Sub,
    },
    {
      src: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1400&q=85',
      alt: 'Navratri Garba & Cultural Mahotsav Celebrations',
      badge: messages.home.slides.s1Badge,
      title: messages.home.slides.s1Title,
      subtitle: messages.home.slides.s1Sub,
    },
    {
      src: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85',
      alt: 'Yuva Committee & Community Unity',
      badge: messages.home.slides.s4Badge,
      title: messages.home.slides.s4Title,
      subtitle: messages.home.slides.s4Sub,
    },
    {
      src: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1400&q=85',
      alt: 'Parivar Diwali & Cultural Gatherings',
      badge: messages.home.slides.s3Badge,
      title: messages.home.slides.s3Title,
      subtitle: messages.home.slides.s3Sub,
    },
  ];

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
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
    <section id="welcome" className="scroll-mt-20 space-y-5">
      {/* 1. Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748B]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 hover:text-[#142B4A] dark:hover:text-white transition-colors"
        >
          <Home className="w-3.5 h-3.5 text-[#64748B]" />
          <span>{messages.home.breadcrumbHome}</span>
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#142B4A] dark:text-text-primary">
          {messages.home.breadcrumbOverview}
        </span>
      </nav>

      {/* 2 & 3. Welcome Heading & Community Introduction */}
      <div className="space-y-2">
        <h1
          id="welcome"
          data-toc={messages.toc.welcome}
          className="scroll-mt-20 font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#142B4A]"
        >
          {messages.home.welcomeTitle}
        </h1>
        <p className="text-sm sm:text-base text-[#263238] max-w-2xl leading-relaxed">
          {messages.home.welcomeSubtitle}
        </p>
      </div>

      {/* 4. Community Hero Banner / Image Carousel */}
      <div
        className="relative rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] overflow-hidden group"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        role="region"
        aria-roledescription="carousel"
        aria-label="Bhatiya Parivar highlights banner"
      >

        <div className="relative h-52 sm:h-64 md:h-72 w-full overflow-hidden bg-[#E8EDF3]">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={slide.src}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.src}
                  alt={slide.alt}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#142B4A]/85 via-[#142B4A]/25 to-transparent" />
              </div>
            );
          })}

          {/* Prev / Next Controls */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-black/40 hover:bg-black/65 text-white backdrop-blur-xs border border-white/15 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-black/40 hover:bg-black/65 text-white backdrop-blur-xs border border-white/15 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Bottom Caption + Slide Dots */}
          <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-white">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D4A84F]/25 border border-[#D4A84F]/40 text-[#E8D5A5] text-[11px] font-semibold backdrop-blur-xs">
                <Sparkles className="w-3 h-3 text-[#D4A84F]" />
                <span>{currentSlide.badge}</span>
              </div>
              <div className="text-base sm:text-lg font-bold leading-snug">
                {currentSlide.title}
              </div>
              <p className="text-xs text-slate-200 line-clamp-1">
                {currentSlide.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.title}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex
                      ? 'w-5 bg-[#D4A84F]'
                      : 'w-2 bg-white/40 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
