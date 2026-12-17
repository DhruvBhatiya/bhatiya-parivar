'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, ArrowRight, MapPin, Image as ImageIcon } from 'lucide-react';
import { EventItem } from '@/types';
import { BlurFade } from '@/components/magicui/blur-fade';
import { MagicCard } from '@/components/magicui/magic-card';

interface UpcomingEventsSectionProps {
  events: EventItem[];
  loading?: boolean;
}

export default function UpcomingEventsSection({ events, loading = false }: UpcomingEventsSectionProps) {
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-5 rounded-full bg-[#D4A84F]" aria-hidden="true" />
          <h2
            id="upcoming-events"
            className="scroll-mt-20 font-heading text-xl sm:text-2xl font-bold text-[#142B4A]"
          >
            Upcoming Events
          </h2>
        </div>

        <Link
          href="/events"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#142B4A] hover:text-[#D4A84F] transition-colors shrink-0"
        >
          <span>View All Events ({events.length})</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#D4A84F]" />
        </Link>
      </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-80 rounded-3xl border border-border bg-surface animate-pulse" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="p-10 rounded-3xl border border-dashed border-border bg-surface/80 text-center space-y-3">
            <Calendar className="w-10 h-10 text-text-muted mx-auto" />
            <h3 className="text-base font-bold text-text-primary">No Upcoming Events Scheduled</h3>
            <p className="text-xs text-text-secondary max-w-md mx-auto">
              Stay tuned for upcoming Bhatiya Parivar sammelans, festivals, and community celebrations.
            </p>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <span>Browse Past Event Gallery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {events.slice(0, 3).map((event, idx) => {
              const photoCount =
                event.photoCount !== undefined
                  ? event.photoCount
                  : (event.media?.filter((m) => m.mediaType === 'IMAGE').length || 0);

              return (
                <BlurFade key={event.id} delay={0.08 * idx} inView>
                  <MagicCard className="h-full overflow-hidden flex flex-col hover:-translate-y-1">
                    <article className="group flex flex-col h-full">
                      <Link
                        href={`/events/${event.slug}`}
                        className="relative aspect-16/10 overflow-hidden bg-surface-subtle"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            event.coverImage ||
                            'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80'
                          }
                          alt={event.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                        <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-xs font-bold bg-[#142B4A]/90 text-white backdrop-blur-md border border-white/15 shadow-xs">
                          {formatDate(event.eventDate)}
                        </div>
                        {photoCount > 0 && (
                          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-semibold backdrop-blur-md border border-white/10 flex items-center gap-1">
                            <ImageIcon className="w-3 h-3 text-amber-300" />
                            <span>{photoCount} Photos</span>
                          </div>
                        )}
                      </Link>

                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-primary px-2 py-0.5 rounded-md bg-primary/10">
                              {event.category || 'Celebration'}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-text-primary group-hover:text-primary transition-colors line-clamp-1 leading-snug">
                            <Link href={`/events/${event.slug}`}>{event.title}</Link>
                          </h3>
                          {event.location && (
                            <div className="flex items-center gap-1.5 text-xs text-text-muted">
                              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                              <span className="truncate">{event.location}</span>
                            </div>
                          )}
                          <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                            {event.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-border/80 flex items-center justify-between">
                          <span className="text-xs text-text-muted">Explore Album</span>
                          <Link
                            href={`/events/${event.slug}`}
                            className="text-xs font-bold text-primary group-hover:translate-x-1 transition-transform flex items-center gap-1"
                          >
                            <span>View Details</span>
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
        )}
    </section>
  );
}
