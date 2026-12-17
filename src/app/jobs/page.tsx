import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { getLastSuccessfulSyncAt, listPublicJobs } from '@/lib/jobs-db';
import JobsListingClient from '@/components/jobs/JobsListingClient';

export const metadata: Metadata = {
  title: 'Career & Job Opportunities',
  description:
    'Discover Gujarat government job notifications from OJAS Gujarat and Maru Gujarat alongside private-sector career opportunities on Bhatiya Parivar.',
  alternates: {
    canonical: '/jobs',
  },
  openGraph: {
    title: 'Career & Job Opportunities | Bhatiya Parivar',
    description:
      'Discover Gujarat government job notifications and private-sector career opportunities.',
    url: '/jobs',
    type: 'website',
    siteName: 'Bhatiya Parivar',
  },
};

function JobsLoadingSkeleton() {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 space-y-8 animate-pulse">
      <div className="max-w-2xl mx-auto space-y-3 text-center">
        <div className="h-6 w-48 bg-[#E8EDF3] rounded-full mx-auto" />
        <div className="h-10 w-80 bg-[#E8EDF3] rounded-xl mx-auto" />
        <div className="h-4 w-96 bg-[#E8EDF3] rounded-lg mx-auto" />
      </div>
      <div className="h-32 bg-[#FAF8F2] border border-[#E2E8F0] rounded-3xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-72 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4"
          >
            <div className="h-5 w-24 bg-[#E8EDF3] rounded-full" />
            <div className="h-6 w-3/4 bg-[#E8EDF3] rounded-lg" />
            <div className="h-4 w-1/2 bg-[#E8EDF3] rounded-lg" />
            <div className="h-20 bg-[#FAF8F2] rounded-xl" />
            <div className="h-9 bg-[#E8EDF3] rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function JobsContent() {
  await connection();
  const [jobs, lastSyncedAt] = await Promise.all([
    listPublicJobs({ category: 'all', includeExpired: false }),
    getLastSuccessfulSyncAt(),
  ]);

  return <JobsListingClient initialJobs={jobs} lastSyncedAt={lastSyncedAt} />;
}

export default function JobsPage() {
  return (
    <Suspense fallback={<JobsLoadingSkeleton />}>
      <JobsContent />
    </Suspense>
  );
}
