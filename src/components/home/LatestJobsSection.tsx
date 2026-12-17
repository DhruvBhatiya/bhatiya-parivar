'use client';

import React from 'react';
import Link from 'next/link';
import { Briefcase, MapPin, ArrowRight, Building2, Clock } from 'lucide-react';
import { JobListing } from '@/types/jobs';

interface LatestJobsSectionProps {
  jobs: JobListing[];
  loading?: boolean;
}

export default function LatestJobsSection({
  jobs,
  loading = false,
}: LatestJobsSectionProps) {
  const latestJobs = jobs.slice(0, 4);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-5 rounded-full bg-[#D4A84F]" aria-hidden="true" />
          <h2
            id="latest-jobs"
            className="scroll-mt-20 font-heading text-xl sm:text-2xl font-bold text-[#142B4A]"
          >
            Latest Jobs
          </h2>
        </div>
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#142B4A] hover:text-[#D4A84F] transition-colors shrink-0"
        >
          <span>View All Jobs</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#D4A84F]" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-36 rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] animate-pulse"
            />
          ))}
        </div>
      ) : latestJobs.length === 0 ? (
        <div className="p-6 rounded-xl border border-dashed border-[#EAEAEA] bg-[#FFFFFF] text-center space-y-1.5">
          <Briefcase className="w-7 h-7 text-[#64748B] mx-auto" />
          <p className="text-sm font-semibold text-[#142B4A]">
            No Active Job Postings Right Now
          </p>
          <p className="text-xs text-[#64748B]">
            Check back soon or browse the Career &amp; Job Opportunities portal.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {latestJobs.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.slug}`}
              className="group p-4 rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] hover:border-[#D4A84F]/70 transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded border border-[#EAEAEA] bg-[#FFFFFF] text-[10px] font-semibold uppercase tracking-wider text-[#142B4A]">
                    {job.category === 'government' ? 'Government' : 'Private'}
                  </span>
                  {job.application_deadline && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                      <Clock className="w-3 h-3 text-[#D4A84F]" />
                      <span>Due {job.application_deadline}</span>
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-[#142B4A] line-clamp-2 leading-snug">
                  {job.title}
                </h3>
              </div>

              <div className="pt-2.5 border-t border-[#EAEAEA] flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                <span className="inline-flex items-center gap-1 truncate">
                  <Building2 className="w-3 h-3 text-[#D4A84F] shrink-0" />
                  <span className="truncate">
                    {job.company_name || job.department_name || 'Bhatiya Parivar'}
                  </span>
                </span>
                {job.location && (
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <MapPin className="w-3 h-3 text-[#64748B]" />
                    <span>{job.location}</span>
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
