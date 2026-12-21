import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Megaphone,
  CalendarDays,
  ArrowRight,
  AlertTriangle,
  Pin,
  ArrowLeft,
} from 'lucide-react';
import { getPublicAnnouncements } from '@/lib/announcements-db';
import { getServerLocale, getMessages } from '@/i18n/server';
import { pickLocalizedText } from '@/i18n/config';
import PageSection from '@/components/layout/PageSection';

export const metadata: Metadata = {
  title: 'Community Announcements & Notice Board | Bhatiya Parivar',
  description:
    'Stay updated with the latest news, announcements, notices and important information from Bhatiya Parivar.',
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

export default async function AnnouncementsPage() {
  const locale = await getServerLocale();
  const messages = getMessages(locale);
  const announcements = await getPublicAnnouncements();

  return (
    <div className="w-full">
      <PageSection index={0}>
      <div className="space-y-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#142B4A] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {messages.common.backToHome}
        </Link>
        <div className="flex items-center gap-2.5">
          <span
            className="w-1 h-7 rounded-full bg-[#D4A84F] shrink-0"
            aria-hidden="true"
          />
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] tracking-tight">
            {messages.noticeBoard.heading}
          </h1>
        </div>
        <p className="text-sm text-[#64748B] pl-3.5">
          {messages.noticeBoard.subtitle}
        </p>
      </div>
      </PageSection>

      <PageSection index={1} noBorder>

      {announcements.length === 0 ? (
        <div className="rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-10 text-center space-y-2">
          <div className="w-11 h-11 rounded-xl bg-[#FAF8F2] border border-[#EAEAEA] flex items-center justify-center mx-auto">
            <Megaphone className="w-5 h-5 text-[#D4A84F]" />
          </div>
          <p className="text-sm font-medium text-[#263238]">
            {messages.noticeBoard.empty}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {announcements.map((item) => (
            <Link
              key={item.id}
              href={`/announcements/${item.slug}`}
              className="group block rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] hover:border-[#D4A84F]/70 hover:bg-[#FAF8F2]/40 p-5 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#EAEAEA]">
                    {item.category}
                  </span>
                  {item.priority === 'urgent' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF2F2] text-[#C44545] border border-[#FECACA]">
                      <AlertTriangle className="w-3 h-3" />
                      {messages.noticeBoard.urgent}
                    </span>
                  )}
                  {item.priority === 'important' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#D4A84F]">
                      <Pin className="w-3 h-3 text-[#D4A84F]" />
                      {messages.noticeBoard.important}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                  <CalendarDays className="w-3.5 h-3.5 text-[#D4A84F]" />
                  {formatDate(item.published_at)}
                </span>
              </div>

              <h2 className="font-heading text-lg font-bold text-[#142B4A] group-hover:text-[#1D3B61]">
                {pickLocalizedText(locale, item.title, item.title_gu)}
              </h2>
              <p className="mt-1.5 text-sm text-[#263238] leading-relaxed">
                {pickLocalizedText(locale, item.short_description, item.short_description_gu)}
              </p>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#142B4A] group-hover:text-[#D4A84F] transition-colors">
                <span>{messages.noticeBoard.readFullNotice}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      )}
      </PageSection>
    </div>
  );
}
