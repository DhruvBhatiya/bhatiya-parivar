'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, ChevronRight, ArrowRight, Newspaper } from 'lucide-react';
import { EventItem } from '@/types';

interface LatestUpdatesSectionProps {
  events: EventItem[];
  loading?: boolean;
}

export default function LatestUpdatesSection({
  events,
  loading = false,
}: LatestUpdatesSectionProps) {
  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const recentUpdates = events.slice(0, 3);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-5 rounded-full bg-[#D4A84F]" aria-hidden="true" />
          <h2
            id="latest-updates"
            className="scroll-mt-20 font-heading text-xl sm:text-2xl font-bold text-[#142B4A]"
          >
            Latest Updates
          </h2>
        </div>
        <Link
          href="/events"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#142B4A] hover:text-[#D4A84F] transition-colors shrink-0"
        >
          <span>View All Updates</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#D4A84F]" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] animate-pulse"
            />
          ))}
        </div>
      ) : recentUpdates.length === 0 ? (
        <div className="p-6 rounded-xl border border-dashed border-[#EAEAEA] bg-[#FFFFFF] text-center space-y-1.5">
          <Newspaper className="w-7 h-7 text-[#64748B] mx-auto" />
          <p className="text-sm font-semibold text-[#142B4A]">
            No Community Updates Yet
          </p>
          <p className="text-xs text-[#64748B]">
            Published events and community updates will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#EAEAEA] rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] overflow-hidden">
          {recentUpdates.map((item) => (
            <Link
              key={item.id}
              href={`/events/${item.slug}`}
              className="group flex items-center gap-4 p-4 hover:bg-[#F7F7F7] transition-colors"
            >
              <div className="w-24 sm:w-28 aspect-16/10 rounded-lg overflow-hidden bg-[#F7F7F7] shrink-0 border border-[#EAEAEA]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    item.coverImage ||
                    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <h3 className="text-sm font-semibold text-[#142B4A] truncate">
                  {item.title}
                </h3>
                <p className="text-xs text-[#263238] line-clamp-1">
                  {item.description}
                </p>
                <div className="flex items-center gap-2.5 pt-0.5 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#D4A84F]" />
                    <span>{formatDate(item.eventDate)}</span>
                  </span>
                  <span className="text-[#EAEAEA]">|</span>
                  <span className="px-2 py-0.5 rounded border border-[#EAEAEA] bg-[#FFFFFF] text-[10px] font-medium text-[#142B4A]">
                    {item.category || 'Event'}
                  </span>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[#142B4A] shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
