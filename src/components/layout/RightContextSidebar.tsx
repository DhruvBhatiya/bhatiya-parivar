'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import OnThisPage from './OnThisPage';
import QuickAccess from './QuickAccess';
import StayConnectedCard from './StayConnectedCard';
import { getPageContextConfig } from './sidebar-config';

export default function RightContextSidebar() {
  const pathname = usePathname();
  const config = getPageContextConfig(pathname);

  return (
    <aside
      aria-label="Table of Contents and Quick Access"
      className="hidden xl:block w-68 2xl:w-76 shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] overflow-y-auto border-r border-[#EAEAEA] bg-[#FFFFFF] py-6 px-4 space-y-6 sidebar-scroll"
    >
      <OnThisPage
        title={config.sectionsTitle || 'On This Page'}
        fallbackSections={config.sections}
      />
      <div className="border-t border-[#EAEAEA]" />
      <QuickAccess links={config.quickAccess} />
      <StayConnectedCard />
    </aside>
  );
}
