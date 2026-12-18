'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown, List, Cake } from 'lucide-react';
import OnThisPage from './OnThisPage';
import UpcomingBirthdaysWidget from './UpcomingBirthdaysWidget';
import QuickAccess from './QuickAccess';
import StayConnectedCard from './StayConnectedCard';
import { getPageContextConfig } from './sidebar-config';
import { useLanguage } from '@/i18n/LanguageContext';

interface MainContentProps {
  children: React.ReactNode;
}

export default function MainContent({ children }: MainContentProps) {
  const pathname = usePathname();
  const { messages } = useLanguage();
  const config = getPageContextConfig(pathname);
  const [tocOpen, setTocOpen] = useState(false);
  const [birthdaysOpen, setBirthdaysOpen] = useState(false);

  return (
    <main className="flex-1 min-w-0 bg-[#FFFFFF]">
      {/* Compact On-This-Page collapsible bar on tablet/mobile (< xl) */}
      <div className="xl:hidden border-b border-[#EAEAEA] bg-[#FFFFFF] px-4 sm:px-6 py-2.5">
        <button
          type="button"
          onClick={() => setTocOpen((prev) => !prev)}
          className="w-full flex items-center justify-between text-xs font-semibold text-[#142B4A] cursor-pointer"
          aria-expanded={tocOpen}
        >
          <span className="flex items-center gap-2">
            <List className="w-3.5 h-3.5 text-[#D4A84F]" />
            <span>{config.sectionsTitle === 'On This Page' || !config.sectionsTitle ? messages.sidebar.onThisPage : config.sectionsTitle}</span>
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#64748B] transition-transform duration-150 ${
              tocOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
        {tocOpen && (
          <div className="pt-3 pb-1">
            <OnThisPage
              title={config.sectionsTitle || 'On This Page'}
              fallbackSections={config.sections}
            />
          </div>
        )}
      </div>

      {/* Compact Upcoming Birthdays collapsible bar on tablet/mobile (< xl) */}
      <div className="xl:hidden border-b border-[#EAEAEA] bg-[#FFFFFF] px-4 sm:px-6 py-2.5">
        <button
          type="button"
          onClick={() => setBirthdaysOpen((prev) => !prev)}
          className="w-full flex items-center justify-between text-xs font-semibold text-[#142B4A] cursor-pointer py-1"
          aria-expanded={birthdaysOpen}
        >
          <span className="flex items-center gap-2">
            <Cake className="w-3.5 h-3.5 text-[#D4A84F]" />
            <span>{messages.birthdays.heading}</span>
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#64748B] transition-transform duration-150 ${
              birthdaysOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
        {birthdaysOpen && (
          <div className="pt-3 pb-1">
            <UpcomingBirthdaysWidget hideHeader />
          </div>
        )}
      </div>

      {/* Primary Center Page Content (scanned by OnThisPage TOC) */}
      <div id="main-center-content" className="w-full">
        {children}
      </div>

      {/* Right Sidebar Content shown below main content on < xl screens */}
      <div className="xl:hidden border-t border-[#EAEAEA] bg-[#FFFFFF] px-4 sm:px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <QuickAccess links={config.quickAccess} />
          <StayConnectedCard />
        </div>
      </div>
    </main>
  );
}
