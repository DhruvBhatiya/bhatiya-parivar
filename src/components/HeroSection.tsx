import React from 'react';
import Link from 'next/link';
import { Calendar, Image as ImageIcon, Sparkles, Video, Users, Heart, ArrowRight } from 'lucide-react';
import { Youtube } from './BrandIcons';

interface HeroSectionProps {
  onWatchLatest?: () => void;
}

export default function HeroSection({ onWatchLatest }: HeroSectionProps) {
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
                href="/gallery"
                className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-semibold bg-surface/90 border border-border text-text-primary hover:bg-surface-hover hover:border-primary/40 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-xs backdrop-blur-md"
              >
                <ImageIcon className="w-4 h-4 text-primary" />
                <span>Community Photo Gallery</span>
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

          {/* Right Column: Visual Portrait & Creative Cards */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md">
              {/* Outer decorative glowing gradient border */}
              <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 opacity-30 blur-xl group-hover:opacity-50 transition duration-1000 -z-10" />

              <div className="relative rounded-3xl border border-white/20 dark:border-white/10 bg-surface/95 backdrop-blur-md p-3.5 shadow-2xl">
                {/* Visual Image */}
                <div className="relative aspect-4/5 rounded-2xl overflow-hidden bg-surface-subtle group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85"
                    alt="Bhatiya Parivar Gathering & Cultural Celebration"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                  {/* Bottom overlay badge */}
                  <div className="absolute bottom-4 left-4 right-4 text-white space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold backdrop-blur-md">
                      <Heart className="w-3 h-3 fill-amber-300" />
                      <span>Shree Bhatiya Parivar</span>
                    </div>
                    <div className="text-xl font-black tracking-tight leading-snug">Annual Sneh Milan & Sammelan</div>
                    <p className="text-xs text-gray-200 line-clamp-1">
                      Traditions • Achievers Felicitation • Devotional Ras
                    </p>
                  </div>
                </div>

                {/* Floating badge top right */}
                <Link
                  href="/events"
                  className="absolute -top-3 -right-3 hidden sm:flex items-center gap-2.5 p-3 rounded-2xl bg-surface/95 border border-border shadow-xl backdrop-blur-md hover:border-primary/50 hover:scale-105 transition-all duration-200"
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
                  href="/videos"
                  className="absolute -bottom-3 -left-3 hidden sm:flex items-center gap-2.5 p-3 rounded-2xl bg-surface/95 border border-border shadow-xl backdrop-blur-md hover:border-primary/50 hover:scale-105 transition-all duration-200"
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
                    <Video className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-text-primary">Cultural Videos</div>
                    <div className="text-[10px] text-text-muted">Garba & Highlights</div>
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
