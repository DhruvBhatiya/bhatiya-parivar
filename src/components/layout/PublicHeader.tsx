'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  User,
  Menu,
  X,
  ChevronDown,
  LogIn,
  UserPlus,
  Users,
  ShieldCheck,
  Lock,
  ArrowRight,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuthSession } from '@/components/auth/AuthProvider';

interface PublicHeaderProps {
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export default function PublicHeader({
  mobileMenuOpen,
  onToggleMobileMenu,
}: PublicHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { messages } = useLanguage();
  const { session, loading: authLoading, logout } = useAuthSession();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const loginRef = useRef<HTMLDivElement>(null);

  const TOP_NAV_ITEMS = [
    { label: messages.nav.home, href: '/' },
    { label: messages.nav.about, href: '/about' },
    { label: messages.nav.members, href: '/members' },
    { label: messages.nav.events, href: '/events' },
    { label: messages.nav.jobs, href: '/jobs' },
    { label: messages.nav.gallery, href: '/gallery' },
  ];

  const SEARCH_QUICK_LINKS = [
    { label: messages.sidebar.overview, href: '/', category: 'Page' },
    { label: messages.sidebar.about, href: '/about', category: 'Page' },
    { label: messages.sidebar.familyDirectory, href: '/families', category: 'Directory' },
    { label: messages.sidebar.familyRegistration, href: '/family/register', category: 'Portal' },
    { label: messages.nav.familyLogin, href: '/family/login', category: 'Portal' },
    { label: messages.sidebar.yuvaCommittee, href: '/yuva-committee', category: 'Committee' },
    { label: messages.sidebar.membersDirectory, href: '/members', category: 'Directory' },
    { label: messages.sidebar.eventsCelebrations, href: '/events', category: 'Events' },
    { label: messages.sidebar.jobsCareers, href: '/jobs', category: 'Careers' },
    { label: messages.sidebar.photoGallery, href: '/gallery', category: 'Media' },
    { label: messages.sidebar.announcements, href: '/announcements', category: 'News' },
    { label: messages.sidebar.monthlyContributions, href: '/contributions', category: 'Finance' },
    { label: messages.sidebar.contact, href: '/#contact', category: 'Support' },
  ];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (loginRef.current && !loginRef.current.contains(e.target as Node)) {
        setLoginMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredLinks = searchQuery.trim()
    ? SEARCH_QUICK_LINKS.filter(
        (item) =>
          item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          item.category.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredLinks.length > 0) {
      router.push(filteredLinks[0].href);
      setSearchFocused(false);
      setSearchQuery('');
    } else if (searchQuery.trim()) {
      router.push('/families');
      setSearchFocused(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full h-16 bg-[#FFFFFF] border-b border-[#EAEAEA]">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu Trigger + Brand Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] text-[#142B4A] hover:bg-[#F7F7F7] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            href="/"
            className="flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A84F] rounded-lg"
            aria-label="Bhatiya Parivar Home"
          >
            <BhatiyaLogo size="sm" variant="full" />
          </Link>
        </div>

        {/* Center: Primary Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1 lg:gap-2 h-full"
        >
          {TOP_NAV_ITEMS.map((item) => {
            const isHash = item.href.startsWith('/#');
            const isActive =
              !isHash &&
              (pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href)));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative h-full inline-flex items-center px-3 text-[15px] leading-[20px] lg:text-[16px] lg:leading-[22px] transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-[#142B4A] font-semibold'
                    : 'text-[#263238] font-medium hover:text-[#142B4A]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-2.5 right-2.5 h-0.5 bg-[#D4A84F] rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Community Search + White/Gold-Border Login Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div ref={searchRef} className="relative hidden sm:block">
            <form onSubmit={handleSearchSubmit}>
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  onFocus={() => setSearchFocused(true)}
                  placeholder={messages.nav.searchPlaceholder}
                  aria-label={messages.nav.searchPlaceholder}
                  className="w-44 lg:w-56 xl:w-64 pl-8.5 pr-3 py-1.5 rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] text-xs text-[#263238] placeholder:text-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#D4A84F] focus:border-[#D4A84F] transition-colors"
                />
              </div>
            </form>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] shadow-lg p-1.5 z-50">
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {messages.nav.quickJump}
                </div>
                {filteredLinks.length === 0 ? (
                  <div className="px-3 py-2.5 text-xs text-[#64748B]">
                    {messages.nav.noMatches}
                  </div>
                ) : (
                  <div className="space-y-0.5 max-h-64 overflow-y-auto">
                    {filteredLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          setSearchFocused(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A] transition-colors"
                      >
                        <span>{item.label}</span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#F7F7F7] text-[#64748B] border border-[#EAEAEA]">
                          {item.category}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Language Selector */}
          <LanguageSwitcher />

          {/* Dynamic Auth Area: User Menu + Logout when logged in, Login dropdown when logged out */}
          {!authLoading && session.authenticated ? (
            <div ref={loginRef} className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLoginMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FAF8F2] border border-[#D4A84F] hover:bg-[#f3eedf] transition-colors cursor-pointer whitespace-nowrap max-w-[180px]"
                aria-expanded={loginMenuOpen}
                aria-haspopup="menu"
              >
                <User className="w-3.5 h-3.5 text-[#142B4A] shrink-0" />
                <span className="truncate">{session.displayName || 'Account'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#64748B] shrink-0 transition-transform duration-150 ${
                    loginMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {loginMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] shadow-lg p-1.5 z-50 space-y-0.5"
                >
                  <div className="px-3 py-2 border-b border-[#EAEAEA]">
                    <p className="text-xs font-bold text-[#142B4A] truncate">
                      {session.displayName || 'Signed In'}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      {session.role === 'admin'
                        ? 'Administrator'
                        : session.role === 'committee_member'
                        ? 'Yuva Committee'
                        : 'Family Member'}
                    </p>
                  </div>
                  {session.dashboardHref && (
                    <Link
                      href={session.dashboardHref}
                      role="menuitem"
                      onClick={() => setLoginMenuOpen(false)}
                      className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <LayoutDashboard className="w-3.5 h-3.5 text-[#D4A84F]" />
                        <span>Go to Dashboard</span>
                      </span>
                      <ArrowRight className="w-3 h-3 text-[#64748B]" />
                    </Link>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setLoginMenuOpen(false);
                      void logout('/');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </span>
                  </button>
                </div>
              )}
            </div>
          ) : (
          <div ref={loginRef} className="relative">
            <button
              type="button"
              onClick={() => setLoginMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#D4A84F] hover:bg-[#FAF8F2] transition-colors cursor-pointer whitespace-nowrap"
              aria-expanded={loginMenuOpen}
              aria-haspopup="menu"
            >
              <User className="w-3.5 h-3.5 text-[#142B4A]" />
              <span>{messages.nav.login}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-150 ${
                  loginMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {loginMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] shadow-lg p-1.5 z-50 space-y-0.5"
              >
                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {messages.nav.familyPortal}
                </div>
                <Link
                  href="/family/login"
                  role="menuitem"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <LogIn className="w-3.5 h-3.5 text-[#D4A84F]" />
                    {messages.nav.familyLogin}
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#64748B]" />
                </Link>
                <Link
                  href="/family/register"
                  role="menuitem"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <UserPlus className="w-3.5 h-3.5 text-[#D4A84F]" />
                    {messages.nav.familyRegister}
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#64748B]" />
                </Link>

                <div className="my-1 border-t border-[#EAEAEA]" />

                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {messages.nav.yuvaPortal}
                </div>
                <Link
                  href="/yuva-committee/login"
                  role="menuitem"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4A84F]" />
                    {messages.nav.yuvaLogin}
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#64748B]" />
                </Link>
                <Link
                  href="/yuva-committee/register"
                  role="menuitem"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-[#D4A84F]" />
                    {messages.nav.yuvaRegister}
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#64748B]" />
                </Link>

                <div className="my-1 border-t border-[#EAEAEA]" />

                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {messages.nav.adminPortal}
                </div>
                <Link
                  href="/admin/login"
                  role="menuitem"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-[#D4A84F]" />
                    {messages.nav.adminLogin}
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#64748B]" />
                </Link>
              </div>
            )}
          </div>
          )}
        </div>
      </div>
    </header>
  );
}
