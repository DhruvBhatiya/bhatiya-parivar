'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { COMMUNITY_SIDEBAR_ITEMS } from './sidebar-config';
import UpcomingBirthdaysWidget from './UpcomingBirthdaysWidget';
import { useLanguage } from '@/i18n/LanguageContext';

const SIDEBAR_LABEL_MAP: Record<string, keyof ReturnType<typeof useLanguage>['messages']['sidebar']> = {
  Overview: 'overview',
  'About Bhatiya Parivar': 'about',
  'Family Directory': 'familyDirectory',
  'Family Registration': 'familyRegistration',
  'Yuva Committee': 'yuvaCommittee',
  'Events & Celebrations': 'eventsCelebrations',
  'Photo Gallery': 'photoGallery',
  'Jobs & Careers': 'jobsCareers',
  Announcements: 'announcements',
  Contact: 'contact',
};

export default function LeftCommunitySidebar() {
  const pathname = usePathname();
  const { messages } = useLanguage();

  return (
    <aside
      aria-label="Community Navigation"
      className="hidden lg:block w-56 xl:w-64 shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] overflow-y-auto border-l border-[#EAEAEA] bg-[#FFFFFF] py-6 px-3 sidebar-scroll"
    >
      <div className="space-y-2">
        <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          {messages.sidebar.community}
        </div>

        <nav className="space-y-0.5 mb-">
          {COMMUNITY_SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isHash = item.href.startsWith('/#');
            const isActive =
              !isHash &&
              (pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href)));

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`group relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${isActive
                  ? 'bg-[#FAF8F2] font-semibold text-[#142B4A]'
                  : 'text-[#263238] font-medium hover:bg-[#F7F7F7] hover:text-[#142B4A]'
                  }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-[#D4A84F]"
                  />
                )}
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${isActive
                    ? 'text-[#D4A84F]'
                    : 'text-[#64748B] group-hover:text-[#142B4A]'
                    }`}
                />
                <span className="truncate">
                  {SIDEBAR_LABEL_MAP[item.label]
                    ? messages.sidebar[SIDEBAR_LABEL_MAP[item.label]]
                    : item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#EAEAEA] my-5" />
      <UpcomingBirthdaysWidget />
    </aside>
  );
}
