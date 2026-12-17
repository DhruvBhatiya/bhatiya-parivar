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
  ArrowRight,
} from 'lucide-react';
import BhatiyaLogo from '@/components/BhatiyaLogo';

const TOP_NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/#about' },
  { label: 'Members', href: '/members' },
  { label: 'Events', href: '/events' },
  { label: 'Jobs', href: '/jobs' },
  { label: 'Gallery', href: '/gallery' },
];

const SEARCH_QUICK_LINKS = [
  { label: 'Community Overview', href: '/', category: 'Page' },
  { label: 'Family Directory', href: '/families', category: 'Directory' },
  { label: 'Family Registration', href: '/family/register', category: 'Portal' },
  { label: 'Family Member Login', href: '/family/login', category: 'Portal' },
  { label: 'Yuva Committee', href: '/yuva-committee', category: 'Committee' },
  { label: 'Yuva Committee Members', href: '/members', category: 'Directory' },
  { label: 'Events & Celebrations', href: '/events', category: 'Events' },
  { label: 'Jobs & Careers', href: '/jobs', category: 'Careers' },
  { label: 'Photo Gallery', href: '/gallery', category: 'Media' },
  { label: 'Video Archive', href: '/videos', category: 'Media' },
  { label: 'Monthly Contributions', href: '/contributions', category: 'Finance' },
  { label: 'Contact Committee', href: '/#contact', category: 'Support' },
];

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
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const loginRef = useRef<HTMLDivElement>(null);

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
                className={`relative h-full inline-flex items-center px-3 text-sm transition-colors whitespace-nowrap ${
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
                  placeholder="Search community..."
                  aria-label="Search community"
                  className="w-44 lg:w-56 xl:w-64 pl-8.5 pr-3 py-1.5 rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] text-xs text-[#263238] placeholder:text-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#D4A84F] focus:border-[#D4A84F] transition-colors"
                />
              </div>
            </form>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] shadow-lg p-1.5 z-50">
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Quick Community Jump
                </div>
                {filteredLinks.length === 0 ? (
                  <div className="px-3 py-2.5 text-xs text-[#64748B]">
                    No matching sections found.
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

          {/* Login Button: White background, Navy text, subtle Gold border */}
          <div ref={loginRef} className="relative">
            <button
              type="button"
              onClick={() => setLoginMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#D4A84F] hover:bg-[#FAF8F2] transition-colors cursor-pointer whitespace-nowrap"
              aria-expanded={loginMenuOpen}
              aria-haspopup="menu"
            >
              <User className="w-3.5 h-3.5 text-[#142B4A]" />
              <span>Login</span>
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
                  Family Portal
                </div>
                <Link
                  href="/family/login"
                  role="menuitem"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <LogIn className="w-3.5 h-3.5 text-[#D4A84F]" />
                    Family Member Login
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
                    Family Registration
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#64748B]" />
                </Link>

                <div className="my-1 border-t border-[#EAEAEA]" />

                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Yuva Committee Portal
                </div>
                <Link
                  href="/yuva-committee/login"
                  role="menuitem"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4A84F]" />
                    Yuva Committee Login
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
                    Committee Registration
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#64748B]" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
