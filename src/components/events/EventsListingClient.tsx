'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  Image as ImageIcon,
  Video,
  ArrowRight,
  Search,
  Sparkles,
  Filter,
  Users
} from 'lucide-react';
import { EventItem } from '@/types';
import { BlurFade } from '@/components/magicui/blur-fade';
import { MagicCard } from '@/components/magicui/magic-card';
import { BorderBeam } from '@/components/magicui/border-beam';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { DotPattern } from '@/components/magicui/dot-pattern';
import PageSection from '@/components/layout/PageSection';

interface EventsListingClientProps {
  initialEvents: EventItem[];
}

export default function EventsListingClient({ initialEvents }: EventsListingClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState(6);

  // Extract available years from events
  const years = useMemo(() => {
    const set = new Set<string>();
    initialEvents.forEach((ev) => {
      if (ev.eventDate) {
        const year = ev.eventDate.substring(0, 4);
        if (year && !isNaN(Number(year))) set.add(year);
      }
    });
    return ['All', ...Array.from(set).sort((a, b) => Number(b) - Number(a))];
  }, [initialEvents]);

  // Extract available categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    initialEvents.forEach((ev) => {
      if (ev.category) set.add(ev.category);
    });
    return ['All', ...Array.from(set)];
  }, [initialEvents]);

  // Filter and sort events (latest first)
  const filteredEvents = useMemo(() => {
    return initialEvents.filter((event) => {
      // Search query filter
      const matchesSearch =
        !searchQuery.trim() ||
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (event.location && event.location.toLowerCase().includes(searchQuery.toLowerCase()));

      // Year filter
      const eventYear = event.eventDate ? event.eventDate.substring(0, 4) : '';
      const matchesYear = selectedYear === 'All' || eventYear === selectedYear;

      // Category filter
      const matchesCategory =
        selectedCategory === 'All' ||
        (event.category && event.category.toLowerCase() === selectedCategory.toLowerCase());

      return matchesSearch && matchesYear && matchesCategory;
    });
  }, [initialEvents, searchQuery, selectedYear, selectedCategory]);

  const displayedEvents = filteredEvents.slice(0, visibleCount);
  const hasMore = visibleCount < filteredEvents.length;

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="w-full">
      <PageSection index={0}>
        {/* Header Hero Section */}
        <BlurFade inView>
        <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-surface/90 backdrop-blur-md p-8 sm:p-12 shadow-sm">
          <DotPattern className="opacity-25 [mask-image:radial-gradient(600px_circle_at_right,white,transparent)]" />
          <BorderBeam size={140} duration={11} colorFrom="#142B4A" colorTo="#D4A84F" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-[#D4A84F]/15 via-[#142B4A]/10 to-transparent rounded-full blur-3xl pointer-events-none -z-1" />

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Community Gatherings & Traditions</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-text-primary tracking-tight leading-[1.15]">
              Bhatiya Parivar Events & Celebrations
            </h1>

            <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
              Explore the rich tapestry of our family sammelans, cultural festivals, youth gatherings, and devotional mahotsavs. Each event preserves our unity and heritage with dedicated photo galleries and video memories.
            </p>
          </div>

          {/* Quick Stats Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 mt-8 border-t border-border">
            <div className="p-3.5 rounded-2xl bg-surface-subtle/60 border border-border/60">
              <div className="text-2xl font-black text-primary">
                <NumberTicker value={initialEvents.length} />
              </div>
              <div className="text-xs font-medium text-text-muted mt-0.5">Total Events</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-surface-subtle/60 border border-border/60">
              <div className="text-2xl font-black text-text-primary">
                <NumberTicker value={initialEvents.reduce((acc, ev) => acc + (ev.photoCount || (ev.media?.filter(m => m.mediaType === 'IMAGE').length || 0)), 0)} />+
              </div>
              <div className="text-xs font-medium text-text-muted mt-0.5">High-Res Photos</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-surface-subtle/60 border border-border/60">
              <div className="text-2xl font-black text-text-primary">
                <NumberTicker value={initialEvents.reduce((acc, ev) => acc + (ev.videoCount || (ev.media?.filter(m => m.mediaType === 'VIDEO').length || 0)), 0)} />
              </div>
              <div className="text-xs font-medium text-text-muted mt-0.5">Video Highlights</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-surface-subtle/60 border border-border/60">
              <div className="text-2xl font-black bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Google Drive</div>
              <div className="text-xs font-medium text-text-muted mt-0.5">Direct Cloud Sync</div>
            </div>
          </div>
        </div>
        </BlurFade>

        {/* Filters and Search Bar */}
        <div className="p-4 rounded-3xl border border-border/80 bg-surface/90 backdrop-blur-md shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by event title, location, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-border bg-surface-subtle/80 text-xs sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-text-muted hover:text-text-primary px-2 py-0.5 rounded-md hover:bg-surface-hover"
              >
                Clear
              </button>
            )}
          </div>

          {/* Year and Category Selectors */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Year Filter */}
            <div className="flex items-center gap-2 text-xs text-text-secondary bg-surface-subtle/80 px-3.5 py-2 rounded-2xl border border-border">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span className="font-bold text-text-primary">Year:</span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-transparent font-semibold text-text-primary focus:outline-none cursor-pointer"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y === 'All' ? 'All Years' : y}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Filter */}
            {categories.length > 2 && (
              <div className="flex items-center gap-2 text-xs text-text-secondary bg-surface-subtle/80 px-3.5 py-2 rounded-2xl border border-border">
                <Filter className="w-3.5 h-3.5 text-orange-600" />
                <span className="font-bold text-text-primary">Category:</span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-transparent font-semibold text-text-primary focus:outline-none cursor-pointer"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c === 'All' ? 'All Categories' : c}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </PageSection>

      <PageSection index={1} noBorder>
        {/* Event Cards Grid */}
        {displayedEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {displayedEvents.map((event) => {
              const photoCount =
                event.photoCount !== undefined
                  ? event.photoCount
                  : (event.media?.filter((m) => m.mediaType === 'IMAGE').length || 0);

              const videoCount =
                event.videoCount !== undefined
                  ? event.videoCount
                  : (event.media?.filter((m) => m.mediaType === 'VIDEO').length || 0);

              return (
                <BlurFade key={event.id} delay={0.04 * (displayedEvents.indexOf(event) % 6)} inView>
                <MagicCard className="h-full overflow-hidden flex flex-col hover:-translate-y-1.5">
                <article
                  className="group flex flex-col h-full"
                >
                  {/* Event Cover Image */}
                  <Link
                    href={`/events/${event.slug}`}
                    className="relative aspect-16/10 overflow-hidden bg-surface-subtle block"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={event.coverImage || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'}
                      alt={`${event.title} - Bhatiya Parivar celebration`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                    {/* Date Badge */}
                    <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#142B4A]/90 text-white backdrop-blur-md border border-white/15 shadow-xs">
                      <Calendar className="w-3.5 h-3.5 text-[#D4A84F]" />
                      <span>{formatDate(event.eventDate)}</span>
                    </div>

                    {/* Category pill */}
                    {event.category && (
                      <div className="absolute top-3.5 right-3.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs">
                        {event.category}
                      </div>
                    )}

                    {/* Media Count Overlay */}
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-xs font-medium">
                      <div className="flex items-center gap-2">
                        {photoCount > 0 && (
                          <span className="flex items-center gap-1 bg-black/60 px-2.5 py-1 rounded-md backdrop-blur-md border border-white/10 text-[11px] font-semibold">
                            <ImageIcon className="w-3.5 h-3.5 text-white" />
                            <span>{photoCount} {photoCount === 1 ? 'Photo' : 'Photos'}</span>
                          </span>
                        )}
                        {videoCount > 0 && (
                          <span className="flex items-center gap-1 bg-black/60 px-2.5 py-1 rounded-md backdrop-blur-md border border-white/10 text-[11px] font-semibold">
                            <Video className="w-3.5 h-3.5 text-rose-400" />
                            <span>{videoCount} {videoCount === 1 ? 'Video' : 'Videos'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>

                  {/* Event Content Details */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h2 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                        <Link href={`/events/${event.slug}`}>
                          {event.title}
                        </Link>
                      </h2>

                      {event.location && (
                        <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span className="line-clamp-1">{event.location}</span>
                        </div>
                      )}

                      <p className="text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-3">
                        {event.description}
                      </p>
                    </div>

                    {/* Action button */}
                    <div className="pt-3 border-t border-border/80 flex items-center justify-between">
                      <div className="text-[11px] font-bold text-text-muted flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-primary" />
                        <span>Bhatiya Parivar</span>
                      </div>

                      <Link
                        href={`/events/${event.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:text-primary-hover group-hover:translate-x-1 transition-all"
                      >
                        <span>View Event</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
                </MagicCard>
                </BlurFade>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="py-16 px-6 text-center rounded-3xl border border-dashed border-border bg-surface space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
              <Calendar className="w-7 h-7" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-lg font-bold text-text-primary">No events found</h3>
              <p className="text-xs text-text-secondary">
                {searchQuery || selectedYear !== 'All' || selectedCategory !== 'All'
                  ? 'No events match your current filter criteria. Try resetting filters or searching with a different term.'
                  : 'No published events are currently available. Check back soon for upcoming gatherings!'}
              </p>
            </div>
            {(searchQuery || selectedYear !== 'All' || selectedCategory !== 'All') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedYear('All');
                  setSelectedCategory('All');
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary-hover shadow-sm"
              >
                Reset All Filters
              </button>
            )}
          </div>
        )}

        {/* Load More Button */}
        {hasMore && (
          <div className="text-center pt-4">
            <button
              onClick={() => setVisibleCount((prev) => prev + 6)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold text-text-primary bg-surface border border-border hover:bg-surface-hover shadow-sm hover:scale-102 active:scale-98 transition-all"
            >
              <span>Load More Events</span>
              <span className="text-text-muted">
                ({filteredEvents.length - visibleCount} remaining)
              </span>
            </button>
          </div>
        )}
      </PageSection>
    </div>
  );
}

