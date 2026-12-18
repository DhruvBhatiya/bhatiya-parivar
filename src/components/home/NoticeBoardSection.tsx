'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Megaphone,
  Pause,
  Play,
  ArrowRight,
  CalendarDays,
  AlertTriangle,
  Pin,
} from 'lucide-react';
import { CommunityAnnouncement } from '@/types/announcements';
import { useLanguage } from '@/i18n/LanguageContext';
import { pickLocalizedText } from '@/i18n/config';

function formatPublishedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

function PriorityBadge({
  priority,
  urgentLabel,
  importantLabel,
}: {
  priority: CommunityAnnouncement['priority'];
  urgentLabel: string;
  importantLabel: string;
}) {
  if (priority === 'urgent') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FEF2F2] text-[#C44545] border border-[#FECACA] shrink-0">
        <AlertTriangle className="w-2.5 h-2.5" aria-hidden="true" />
        {urgentLabel}
      </span>
    );
  }
  if (priority === 'important') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#D4A84F] shrink-0">
        <Pin className="w-2.5 h-2.5 text-[#D4A84F]" aria-hidden="true" />
        {importantLabel}
      </span>
    );
  }
  return null;
}

interface AnnouncementCardProps {
  item: CommunityAnnouncement;
  isDuplicate?: boolean;
}

function AnnouncementCard({ item, isDuplicate = false }: AnnouncementCardProps) {
  const { locale, messages } = useLanguage();
  const displayTitle = pickLocalizedText(locale, item.title, item.title_gu);
  const displayDesc = pickLocalizedText(
    locale,
    item.short_description,
    item.short_description_gu
  );

  return (
    <Link
      href={`/announcements/${item.slug}`}
      tabIndex={isDuplicate ? -1 : undefined}
      className="group block rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] hover:bg-[#FAF8F2]/60 hover:border-[#D4A84F]/70 p-3.5 sm:p-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A84F]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#EAEAEA]">
            {item.category}
          </span>
          <PriorityBadge
            priority={item.priority}
            urgentLabel={messages.noticeBoard.urgent}
            importantLabel={messages.noticeBoard.important}
          />
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B] shrink-0">
          <CalendarDays className="w-3 h-3 text-[#D4A84F]" aria-hidden="true" />
          {formatPublishedDate(item.published_at)}
        </span>
      </div>

      <h3 className="text-sm font-bold text-[#142B4A] group-hover:text-[#1D3B61] line-clamp-1">
        {displayTitle}
      </h3>

      <p className="mt-1 text-xs text-[#263238] leading-relaxed line-clamp-2">
        {displayDesc}
      </p>

      <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#142B4A] group-hover:text-[#D4A84F] transition-colors">
        <span>{messages.noticeBoard.readMore}</span>
        <ArrowRight
          className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

export default function NoticeBoardSection() {
  const { messages } = useLanguage();
  const [announcements, setAnnouncements] = useState<CommunityAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/announcements?scope=homepage')
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success && Array.isArray(data.announcements)) {
          setAnnouncements(data.announcements);
        }
      })
      .catch(() => {
        // Keep homepage resilient if endpoint fails
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const durationSeconds = Math.max(18, announcements.length * 7);
  const canAnimate = announcements.length >= 3;
  const shouldAnimate = canAnimate && !isPaused;

  return (
    <section
      id="notice-board"
      aria-labelledby="notice-board-heading"
      className="scroll-mt-20 space-y-4"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span
              className="w-1 h-6 rounded-full bg-[#D4A84F] shrink-0"
              aria-hidden="true"
            />
            <h2
              id="notice-board-heading"
              className="font-heading text-xl sm:text-2xl font-bold text-[#142B4A] tracking-tight"
            >
              {messages.noticeBoard.heading}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] pl-3.5">
            {messages.noticeBoard.subtitle}
          </p>
        </div>

        {canAnimate && (
          <div className="flex items-center gap-2 pl-3.5 sm:pl-0 shrink-0">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#EAEAEA] hover:border-[#D4A84F] hover:bg-[#FAF8F2] transition-colors cursor-pointer"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-[#D4A84F]" aria-hidden="true" />
                  <span>{messages.noticeBoard.resume}</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#D4A84F]" aria-hidden="true" />
                  <span>{messages.noticeBoard.pause}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Notice Board Container */}
      <div className="rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-3 sm:p-4">
        {loading ? (
          <div className="space-y-3">
            <div className="h-24 rounded-xl border border-[#EAEAEA] bg-[#FAF8F2]/60 animate-pulse" />
            <div className="h-24 rounded-xl border border-[#EAEAEA] bg-[#FAF8F2]/60 animate-pulse" />
          </div>
        ) : announcements.length === 0 ? (
          <div className="py-8 px-4 text-center flex flex-col items-center justify-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F2] border border-[#EAEAEA] flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-[#D4A84F]" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-[#263238]">
              {messages.noticeBoard.empty}
            </p>
          </div>
        ) : (
          <div
            className={`notice-board-viewport relative ${
              canAnimate
                ? `h-[260px] sm:h-[300px] lg:h-[320px] ${
                    isPaused ? 'overflow-y-auto sidebar-scroll' : 'overflow-hidden'
                  }`
                : 'h-auto'
            }`}
            aria-label="Community announcements"
          >
            {/* Subtle top/bottom fade masks when scrolling */}
            {canAnimate && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-[#FFFFFF] to-transparent z-10"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-[#FFFFFF] to-transparent z-10"
                />
              </>
            )}

            <div
              className={`${
                canAnimate ? 'notice-board-track ' : ''
              }flex flex-col gap-3 py-1`}
              data-paused={!shouldAnimate ? 'true' : 'false'}
              style={
                {
                  '--notice-duration': `${durationSeconds}s`,
                } as React.CSSProperties
              }
            >
              {/* Primary accessible list */}
              <div className="flex flex-col gap-3">
                {announcements.map((item) => (
                  <AnnouncementCard key={item.id} item={item} />
                ))}
              </div>

              {/* Duplicate list for seamless bottom-to-top loop when animating */}
              {shouldAnimate && (
                <div aria-hidden="true" className="flex flex-col gap-3">
                  {announcements.map((item) => (
                    <AnnouncementCard
                      key={`dup-${item.id}`}
                      item={item}
                      isDuplicate
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
