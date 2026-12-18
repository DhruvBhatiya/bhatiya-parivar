import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
  Paperclip,
  Download,
  AlertTriangle,
  Pin,
  ArrowRight,
} from 'lucide-react';
import { getPublicAnnouncementBySlug } from '@/lib/announcements-db';
import AnnouncementContentRenderer from '@/components/announcements/AnnouncementContentRenderer';
import { getServerLocale, getMessages } from '@/i18n/server';
import { pickLocalizedText } from '@/i18n/config';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getServerLocale();
  const [{ announcement }, messages] = await Promise.all([
    getPublicAnnouncementBySlug(slug),
    Promise.resolve(getMessages(locale)),
  ]);

  if (!announcement) {
    return {
      title: `${messages.noticeBoard.notFound} | ${messages.common.brandName}`,
    };
  }

  const displayTitle = pickLocalizedText(locale, announcement.title, announcement.title_gu);
  const displayDesc = pickLocalizedText(
    locale,
    announcement.short_description,
    announcement.short_description_gu
  );

  return {
    title: `${displayTitle} | ${messages.common.brandName}`,
    description: displayDesc,
    openGraph: {
      title: displayTitle,
      description: displayDesc,
      type: 'article',
      publishedTime: announcement.published_at,
      modifiedTime: announcement.updated_at,
      images: announcement.featured_image
        ? [{ url: announcement.featured_image }]
        : undefined,
    },
  };
}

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

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function AnnouncementDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const messages = getMessages(locale);
  const { announcement, related } = await getPublicAnnouncementBySlug(slug);

  if (!announcement) {
    notFound();
  }

  const attachments = announcement.attachments || [];
  const displayTitle = pickLocalizedText(locale, announcement.title, announcement.title_gu);
  const displayShortDesc = pickLocalizedText(
    locale,
    announcement.short_description,
    announcement.short_description_gu
  );
  const displayContent = pickLocalizedText(
    locale,
    announcement.content,
    announcement.content_gu
  );

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Breadcrumb & Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/announcements"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#142B4A] hover:text-[#D4A84F] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {messages.common.backToAnnouncements}
        </Link>

        <Link
          href="/"
          className="text-xs font-medium text-[#64748B] hover:text-[#142B4A] transition-colors"
        >
          {messages.nav.home}
        </Link>
      </div>

      {/* Main Article */}
      <article className="rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-5 sm:p-8 space-y-6">
        <header className="space-y-4 border-b border-[#EAEAEA] pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#EAEAEA]">
              {announcement.category}
            </span>

            {announcement.priority === 'urgent' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#C44545] border border-[#FECACA]">
                <AlertTriangle className="w-3.5 h-3.5" />
                {messages.noticeBoard.urgentNotice}
              </span>
            )}

            {announcement.priority === 'important' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#D4A84F]">
                <Pin className="w-3.5 h-3.5 text-[#D4A84F]" />
                {messages.noticeBoard.important}
              </span>
            )}
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] tracking-tight leading-snug">
            {displayTitle}
          </h1>

          <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
            {displayShortDesc}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#64748B] pt-1">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-[#D4A84F]" />
              {messages.noticeBoard.published}: {formatDate(announcement.published_at)}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#D4A84F]" />
              {messages.noticeBoard.updated}: {formatDate(announcement.updated_at)}
            </span>

            {announcement.author_name && (
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#D4A84F]" />
                {announcement.author_name}
              </span>
            )}
          </div>
        </header>

        {/* Optional Featured Image */}
        {announcement.featured_image && (
          <div className="rounded-xl overflow-hidden border border-[#EAEAEA] bg-[#FAF8F2]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={announcement.featured_image}
              alt={displayTitle}
              className="w-full max-h-[420px] object-cover"
            />
          </div>
        )}

        {/* Safe Rich Content */}
        <AnnouncementContentRenderer content={displayContent} />

        {/* Attachments */}
        {attachments.length > 0 && (
          <div className="pt-5 border-t border-[#EAEAEA] space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#142B4A]">
              <Paperclip className="w-4 h-4 text-[#D4A84F]" />
              {messages.noticeBoard.attachmentsTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {attachments.map((file) => (
                <a
                  key={file.id}
                  href={file.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={file.file_name}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] hover:bg-[#FAF8F2] hover:border-[#D4A84F]/70 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#142B4A] truncate">
                      {file.file_name}
                    </p>
                    {file.file_size > 0 && (
                      <p className="text-[11px] text-[#64748B]">
                        {formatFileSize(file.file_size)}
                      </p>
                    )}
                  </div>
                  <Download className="w-4 h-4 text-[#D4A84F] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}
      </article>

      {/* Related Announcements */}
      {related.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span
              className="w-1 h-5 rounded-full bg-[#D4A84F]"
              aria-hidden="true"
            />
            <h2 className="font-heading text-lg font-bold text-[#142B4A]">
              {messages.noticeBoard.relatedTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/announcements/${item.slug}`}
                className="group rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] hover:border-[#D4A84F]/70 hover:bg-[#FAF8F2]/50 p-4 transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FAF8F2] text-[#142B4A] border border-[#EAEAEA]">
                    {item.category}
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    {formatDate(item.published_at)}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#142B4A] line-clamp-1">
                  {pickLocalizedText(locale, item.title, item.title_gu)}
                </h3>
                <p className="text-xs text-[#64748B] line-clamp-2">
                  {pickLocalizedText(locale, item.short_description, item.short_description_gu)}
                </p>
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#142B4A] group-hover:text-[#D4A84F]">
                  <span>{messages.noticeBoard.readMore}</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
