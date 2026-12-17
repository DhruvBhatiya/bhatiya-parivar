import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  IndianRupee,
  Landmark,
  Mail,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import { getPublicJobBySlug, getRelatedJobs } from '@/lib/jobs-db';
import JobCard, { formatJobDate, getApplyHref, isClosingSoon } from '@/components/jobs/JobCard';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = await getPublicJobBySlug(slug.toLowerCase(), { includeDraft: false });

  if (!job) {
    return {
      title: 'Job Not Found | Bhatiya Parivar',
      robots: { index: false, follow: false },
    };
  }

  const orgName =
    job.category === 'government'
      ? job.department_name || 'Government of Gujarat'
      : job.company_name || 'Private Employer';

  const desc =
    job.description.length > 155
      ? `${job.description.slice(0, 152)}...`
      : job.description;

  return {
    title: `${job.title} – ${orgName}`,
    description: desc,
    alternates: {
      canonical: `/jobs/${job.slug}`,
    },
    openGraph: {
      title: `${job.title} | Bhatiya Parivar Jobs`,
      description: desc,
      url: `/jobs/${job.slug}`,
      type: 'article',
      siteName: 'Bhatiya Parivar',
    },
  };
}

function formatSalary(min: number | null, max: number | null, currency: string): string | null {
  if (min === null && max === null) return null;
  const fmt = (n: number) => n.toLocaleString('en-IN');
  if (min !== null && max !== null) return `${currency} ${fmt(min)} – ${fmt(max)}`;
  if (min !== null) return `From ${currency} ${fmt(min)}`;
  return `Up to ${currency} ${fmt(max as number)}`;
}

async function JobDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const job = await getPublicJobBySlug(slug.toLowerCase(), { includeDraft: false });
  if (!job) {
    notFound();
  }

  const relatedJobs = await getRelatedJobs(job, 3);
  const isGov = job.category === 'government';
  const orgName = isGov
    ? job.department_name || 'Government of Gujarat'
    : job.company_name || 'Private Employer';
  const isClosedOrExpired = job.status === 'closed' || job.status === 'expired';
  const closingSoon = !isClosedOrExpired && isClosingSoon(job.application_deadline);
  const applyTarget = getApplyHref(job);
  const salaryText = formatSalary(job.salary_min, job.salary_max, job.salary_currency);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.posted_at,
    validThrough: job.application_deadline || undefined,
    employmentType: job.employment_type.toUpperCase().replace('-', '_'),
    hiringOrganization: {
      '@type': 'Organization',
      name: orgName,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location || 'Gujarat',
        addressCountry: 'IN',
      },
    },
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Back Link */}
      <div>
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Job Opportunities</span>
        </Link>
      </div>

      {/* Main Header Card */}
      <section className="rounded-3xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                isGov
                  ? 'bg-[#142B4A] text-white'
                  : 'bg-[#D4A84F]/20 text-[#142B4A] dark:text-[#D4A84F] border border-[#D4A84F]/40'
              }`}
            >
              {isGov ? (
                <Landmark className="w-3.5 h-3.5 text-[#D4A84F]" />
              ) : (
                <Building2 className="w-3.5 h-3.5 text-[#142B4A] dark:text-[#D4A84F]" />
              )}
              <span>{isGov ? 'Government Job' : 'Private Sector'}</span>
            </span>

            {closingSoon && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <Clock className="w-3.5 h-3.5" />
                <span>Closing Soon</span>
              </span>
            )}

            {isClosedOrExpired && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 uppercase">
                {job.status === 'expired' ? 'Expired' : 'Closed'}
              </span>
            )}
          </div>

          {job.source_name && (
            <span className="text-xs font-semibold text-[#64748B]">
              Source: <strong className="text-[#142B4A] dark:text-white">{job.source_name}</strong>
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-4 min-w-0">
            {!isGov && job.company_logo && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={job.company_logo}
                alt={orgName}
                className="w-16 h-16 rounded-2xl object-contain border border-[#E2E8F0] bg-[#FAF8F2] p-1.5 shrink-0"
              />
            )}
            <div className="space-y-1.5 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-black text-[#142B4A] dark:text-white leading-tight">
                {job.title}
              </h1>
              <p className="text-sm sm:text-base font-bold text-[#64748B] dark:text-text-secondary">
                {orgName}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {job.notification_url && (
              <a
                href={job.notification_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-[#142B4A]/20 text-[#142B4A] dark:text-white hover:bg-[#FAF8F2] transition-colors"
              >
                <FileText className="w-4 h-4 text-[#D4A84F]" />
                <span>Official Notification</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            {applyTarget && !isClosedOrExpired && (
              <a
                href={applyTarget.href}
                target={applyTarget.external ? '_blank' : undefined}
                rel={applyTarget.external ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] shadow-sm transition-colors"
              >
                <span>Apply Now</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Highlights Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E8EDF3] dark:border-border">
          <div className="p-3.5 rounded-2xl bg-[#FAF8F2] dark:bg-surface">
            <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>Location</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#142B4A] dark:text-white mt-1">
              {job.location || 'Gujarat'}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FAF8F2] dark:bg-surface">
            <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>Employment Type</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#142B4A] dark:text-white mt-1">
              {job.employment_type}
              {job.work_mode ? ` (${job.work_mode})` : ''}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FAF8F2] dark:bg-surface">
            <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>Vacancies</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#142B4A] dark:text-white mt-1">
              {job.vacancies !== null ? job.vacancies.toLocaleString('en-IN') : 'As per notice'}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FAF8F2] dark:bg-surface">
            <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>Last Date to Apply</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#142B4A] dark:text-white mt-1">
              {formatJobDate(job.application_deadline) || 'See Official Notice'}
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Body */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Description & Eligibility */}
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-3xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-black text-[#142B4A] dark:text-white">
              Job Description &amp; Overview
            </h2>
            <div className="text-sm text-[#263238] dark:text-text-body leading-relaxed whitespace-pre-line">
              {job.description}
            </div>
          </section>

          {(job.qualification || job.experience || (job.required_skills && job.required_skills.length > 0)) && (
            <section className="rounded-3xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-black text-[#142B4A] dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#D4A84F]" />
                <span>Eligibility, Qualifications &amp; Skills</span>
              </h2>
              <div className="space-y-3 text-sm">
                {job.qualification && (
                  <div>
                    <span className="text-xs font-bold uppercase text-[#64748B] block">
                      Required Qualification
                    </span>
                    <p className="font-semibold text-[#142B4A] dark:text-white mt-0.5">
                      {job.qualification}
                    </p>
                  </div>
                )}
                {job.experience && (
                  <div>
                    <span className="text-xs font-bold uppercase text-[#64748B] block">
                      Experience Required
                    </span>
                    <p className="font-semibold text-[#142B4A] dark:text-white mt-0.5">
                      {job.experience}
                    </p>
                  </div>
                )}
                {job.required_skills && job.required_skills.length > 0 && (
                  <div>
                    <span className="text-xs font-bold uppercase text-[#64748B] block mb-2">
                      Required Skills
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {job.required_skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-full text-xs font-semibold bg-[#E8EDF3] dark:bg-surface text-[#142B4A] dark:text-white"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {job.application_instructions && (
            <section className="rounded-3xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-black text-[#142B4A] dark:text-white">
                How to Apply
              </h2>
              <p className="text-sm text-[#263238] dark:text-text-body leading-relaxed whitespace-pre-line">
                {job.application_instructions}
              </p>
            </section>
          )}
        </div>

        {/* Right: Important Dates, Salary, Contact & Source */}
        <aside className="space-y-6">
          <div className="rounded-3xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-6 space-y-4">
            <h3 className="text-base font-black text-[#142B4A] dark:text-white">
              Important Dates
            </h3>
            <dl className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between py-2 border-b border-[#E8EDF3] dark:border-border">
                <dt className="text-[#64748B]">Posted Date</dt>
                <dd className="font-bold text-[#142B4A] dark:text-white">
                  {formatJobDate(job.posted_at) || '—'}
                </dd>
              </div>
              {job.application_start_date && (
                <div className="flex items-center justify-between py-2 border-b border-[#E8EDF3] dark:border-border">
                  <dt className="text-[#64748B]">Application Start</dt>
                  <dd className="font-bold text-[#142B4A] dark:text-white">
                    {formatJobDate(job.application_start_date)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#64748B]">Application Deadline</dt>
                <dd className="font-bold text-[#142B4A] dark:text-white">
                  {formatJobDate(job.application_deadline) || 'See Notification'}
                </dd>
              </div>
            </dl>
          </div>

          {salaryText && (
            <div className="rounded-3xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-card p-6 space-y-2">
              <h3 className="text-sm font-black text-[#142B4A] dark:text-white flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-[#D4A84F]" />
                <span>Salary / Compensation</span>
              </h3>
              <p className="text-base font-extrabold text-[#142B4A] dark:text-[#D4A84F]">
                {salaryText}
              </p>
            </div>
          )}

          {(job.application_email || job.contact_info || job.source_url) && (
            <div className="rounded-3xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-6 space-y-3 text-xs sm:text-sm">
              <h3 className="text-base font-black text-[#142B4A] dark:text-white">
                Contact &amp; Official Links
              </h3>
              {job.application_email && (
                <div className="flex items-center gap-2 text-[#263238] dark:text-text-body">
                  <Mail className="w-4 h-4 text-[#D4A84F] shrink-0" />
                  <a href={`mailto:${job.application_email}`} className="hover:underline truncate">
                    {job.application_email}
                  </a>
                </div>
              )}
              {job.contact_info && (
                <div className="flex items-start gap-2 text-[#263238] dark:text-text-body">
                  <Phone className="w-4 h-4 text-[#D4A84F] shrink-0 mt-0.5" />
                  <span>{job.contact_info}</span>
                </div>
              )}
              {job.source_url && (
                <div className="pt-2">
                  <a
                    href={job.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline"
                  >
                    <span>Visit Original Source ({job.source_name || 'External'})</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Related Jobs */}
      {relatedJobs.length > 0 && (
        <section className="space-y-5 pt-4">
          <h2 className="text-xl font-black text-[#142B4A] dark:text-white">
            Related Job Opportunities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedJobs.map((rel) => (
              <JobCard key={rel.id} job={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function JobDetailPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-6 animate-pulse">
          <div className="h-5 w-44 bg-[#E8EDF3] rounded" />
          <div className="h-56 bg-white border border-[#E2E8F0] rounded-3xl" />
          <div className="h-64 bg-white border border-[#E2E8F0] rounded-3xl" />
        </div>
      }
    >
      <JobDetailContent params={params} />
    </Suspense>
  );
}
