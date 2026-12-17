'use client';

import React from 'react';
import Link from 'next/link';
import {
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  GraduationCap,
  Landmark,
  MapPin,
  Briefcase,
  Users,
  ArrowRight,
} from 'lucide-react';
import { MagicCard } from '@/components/magicui/magic-card';
import { JobListing } from '@/types/jobs';

export function formatJobDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function isClosingSoon(deadline: string | null | undefined): boolean {
  if (!deadline) return false;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const end = new Date(deadline);
  end.setHours(0, 0, 0, 0);
  const diffDays = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 7;
}

export function getApplyHref(job: JobListing): { href: string; external: boolean } | null {
  if (job.application_url) {
    return { href: job.application_url, external: true };
  }
  if (job.application_email) {
    return {
      href: `mailto:${job.application_email}?subject=${encodeURIComponent(`Application for ${job.title}`)}`,
      external: true,
    };
  }
  if (job.notification_url) {
    return { href: job.notification_url, external: true };
  }
  return null;
}

export default function JobCard({ job }: { job: JobListing }) {
  const isGov = job.category === 'government';
  const orgName = isGov
    ? job.department_name || 'Government of Gujarat'
    : job.company_name || 'Private Employer';
  const isClosedOrExpired = job.status === 'closed' || job.status === 'expired';
  const closingSoon = !isClosedOrExpired && isClosingSoon(job.application_deadline);
  const applyTarget = getApplyHref(job);

  const postedFormatted = formatJobDate(job.posted_at);
  const startFormatted = formatJobDate(job.application_start_date);
  const deadlineFormatted = formatJobDate(job.application_deadline);

  return (
    <MagicCard
      className="h-full rounded-2xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between p-5 sm:p-6"
      gradientColor="#D4A84F"
      gradientOpacity={0.1}
    >
      <div className="space-y-4">
        {/* Top Badges Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide ${
                isGov
                  ? 'bg-[#142B4A] text-white'
                  : 'bg-[#D4A84F]/20 text-[#142B4A] dark:text-[#D4A84F] border border-[#D4A84F]/40'
              }`}
            >
              {isGov ? (
                <Landmark className="w-3 h-3 text-[#D4A84F]" />
              ) : (
                <Building2 className="w-3 h-3 text-[#142B4A] dark:text-[#D4A84F]" />
              )}
              <span>{isGov ? 'Government' : 'Private'}</span>
            </span>

            {closingSoon && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <Clock className="w-3 h-3" />
                <span>Closing Soon</span>
              </span>
            )}

            {isClosedOrExpired && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 uppercase">
                {job.status === 'expired' ? 'Expired' : 'Closed'}
              </span>
            )}
          </div>

          {job.source_name && isGov && (
            <span className="text-[11px] font-semibold text-[#64748B] dark:text-text-secondary">
              Source: {job.source_name}
            </span>
          )}
        </div>

        {/* Title & Organization */}
        <div className="flex items-start gap-3">
          {!isGov && job.company_logo && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={job.company_logo}
              alt={orgName}
              className="w-11 h-11 rounded-xl object-contain border border-[#E2E8F0] bg-[#FAF8F2] p-1 shrink-0"
            />
          )}
          <div className="min-w-0 space-y-1">
            <Link
              href={`/jobs/${job.slug}`}
              className="block text-base sm:text-lg font-extrabold text-[#142B4A] dark:text-white hover:text-[#D4A84F] transition-colors line-clamp-2 leading-snug"
            >
              {job.title}
            </Link>
            <p className="text-xs sm:text-sm font-semibold text-[#64748B] dark:text-text-secondary truncate">
              {orgName}
            </p>
          </div>
        </div>

        {/* Key Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#263238] dark:text-text-body pt-1">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#D4A84F] shrink-0" />
            <span className="truncate">{job.location || 'Gujarat'}</span>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <Briefcase className="w-3.5 h-3.5 text-[#D4A84F] shrink-0" />
            <span className="truncate">
              {job.employment_type}
              {job.work_mode ? ` • ${job.work_mode}` : ''}
            </span>
          </div>

          {job.qualification && (
            <div className="flex items-center gap-2 min-w-0 sm:col-span-2">
              <GraduationCap className="w-3.5 h-3.5 text-[#D4A84F] shrink-0" />
              <span className="truncate">{job.qualification}</span>
            </div>
          )}

          {job.vacancies !== null && job.vacancies > 0 && (
            <div className="flex items-center gap-2 min-w-0">
              <Users className="w-3.5 h-3.5 text-[#D4A84F] shrink-0" />
              <span>{job.vacancies.toLocaleString('en-IN')} Vacancies</span>
            </div>
          )}
        </div>

        {/* Dates Box */}
        <div className="rounded-xl bg-[#FAF8F2] dark:bg-surface-hover border border-[#E8EDF3] dark:border-border px-3.5 py-2.5 grid grid-cols-2 gap-2 text-[11px]">
          {startFormatted && (
            <div>
              <span className="text-[#64748B] block">Start Date</span>
              <span className="font-bold text-[#142B4A] dark:text-white">{startFormatted}</span>
            </div>
          )}
          <div>
            <span className="text-[#64748B] block">Last Date to Apply</span>
            <span
              className={`font-bold ${
                closingSoon
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-[#142B4A] dark:text-white'
              }`}
            >
              {deadlineFormatted || 'See Notification'}
            </span>
          </div>
          {postedFormatted && (
            <div className={startFormatted ? 'col-span-2 pt-1 border-t border-[#E2E8F0]/70' : ''}>
              <span className="text-[#64748B] inline-flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#D4A84F]" />
                Posted: <strong className="text-[#142B4A] dark:text-white">{postedFormatted}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-5 mt-4 border-t border-[#E8EDF3] dark:border-border flex flex-wrap items-center gap-2.5">
        <Link
          href={`/jobs/${job.slug}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-[#142B4A]/20 dark:border-border text-[#142B4A] dark:text-white hover:bg-[#FAF8F2] dark:hover:bg-surface-hover transition-colors whitespace-nowrap cursor-pointer"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        {applyTarget && !isClosedOrExpired ? (
          <a
            href={applyTarget.href}
            target={applyTarget.external ? '_blank' : undefined}
            rel={applyTarget.external ? 'noopener noreferrer' : undefined}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] shadow-xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Apply Now</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <Link
            href={`/jobs/${job.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[#142B4A] hover:bg-[#1D3B61] text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>{isClosedOrExpired ? 'View Notice' : 'Apply Info'}</span>
          </Link>
        )}
      </div>
    </MagicCard>
  );
}
