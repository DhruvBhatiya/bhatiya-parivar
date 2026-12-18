'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import PublicHeader from './PublicHeader';
import LeftCommunitySidebar from './LeftCommunitySidebar';
import MainContent from './MainContent';
import RightContextSidebar from './RightContextSidebar';
import MobileNavigation from './MobileNavigation';
import Footer from '@/components/Footer';

const STANDALONE_NO_SIDEBAR_PREFIXES = [
  '/member',
  '/family/',
  '/yuva-committee/login',
  '/yuva-committee/register',
  '/yuva-committee/dashboard',
  '/login',
  '/signup',
  '/forgot-password',
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin panel keeps its completely separate layout & navigation unchanged
  if (pathname.startsWith('/admin')) {
    return <>{children}</>;
  }

  // Auth pages and authenticated portals keep their focused full-width/portal layouts
  const isStandaloneShell = STANDALONE_NO_SIDEBAR_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (isStandaloneShell) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicHeader
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />
        <MobileNavigation
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    );
  }

  // Three-Column Documentation-Style Public Layout
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-background">
      <PublicHeader
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <MobileNavigation
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 w-full max-w-[1440px] mx-auto flex items-start">
        <RightContextSidebar />
        <MainContent>{children}</MainContent>
        <LeftCommunitySidebar />
      </div>

      <Footer />
    </div>
  );
}
