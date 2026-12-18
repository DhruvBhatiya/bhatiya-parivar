import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { listPublicYuvaCommitteeMembers } from '@/lib/yuva-committee-db';
import { getEvents, getPhotos } from '@/lib/db';
import { getPublicFamilies } from '@/lib/family-db';
import AboutPageClient from '@/components/about/AboutPageClient';

export const metadata: Metadata = {
  title: 'About Bhatiya Parivar',
  description:
    'Learn about Bhatiya Parivar — our identity, cultural heritage, core values, community traditions, leadership, and family unity.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About Bhatiya Parivar',
    description:
      'Connecting Bhatiya Parivar households, preserving Gujarati traditions, and strengthening community unity.',
    url: '/about',
    type: 'website',
  },
};

async function AboutPageLoader() {
  const [committeeMembers, events, photos, familiesResult] = await Promise.all([
    listPublicYuvaCommitteeMembers().catch(() => []),
    getEvents({ status: 'published' }).catch(() => []),
    getPhotos().catch(() => []),
    getPublicFamilies().catch(() => ({
      enabled: false,
      families: [],
    })),
  ]);

  const totalFamilyMembers = (familiesResult.families || []).reduce(
    (sum, f) => sum + (f.member_count || 0),
    0
  );

  return (
    <AboutPageClient
      committeeMembers={committeeMembers}
      totalEvents={events.length}
      totalFamilies={(familiesResult.families || []).length}
      totalFamilyMembers={totalFamilyMembers}
      photos={photos}
    />
  );
}

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Bhatiya Parivar',
    description:
      'Connecting Bhatiya Parivar households, preserving Gujarati traditions, and strengthening community unity.',
    url: '/about',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense
        fallback={
          <AboutPageClient
            committeeMembers={[]}
            totalEvents={0}
            totalFamilies={0}
            totalFamilyMembers={0}
            photos={[]}
          />
        }
      >
        <AboutPageLoader />
      </Suspense>
    </>
  );
}
