import React, { Suspense } from 'react';
import { listPublicYuvaCommitteeMembers } from '@/lib/yuva-committee-db';
import HomePageClient from '@/components/home/HomePageClient';

async function HomePageLoader() {
  const committeeMembers = await listPublicYuvaCommitteeMembers();
  return <HomePageClient committeeMembers={committeeMembers} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageClient committeeMembers={[]} />}>
      <HomePageLoader />
    </Suspense>
  );
}
