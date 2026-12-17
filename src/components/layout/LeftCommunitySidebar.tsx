'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { COMMUNITY_SIDEBAR_ITEMS } from './sidebar-config';

export default function LeftCommunitySidebar() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Community Navigation"
      className="hidden lg:block w-56 xl:w-64 shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] overflow-y-auto border-r border-[#EAEAEA] bg-[#FFFFFF] py-6 px-3 sidebar-scroll"
    >
      <div className="space-y-2">
        <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          Community
        </div>

        <nav className="space-y-0.5">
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
                className={`group relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                  isActive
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
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#D4A84F]'
                      : 'text-[#64748B] group-hover:text-[#142B4A]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
