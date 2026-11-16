'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Video, Image as ImageIcon, Shield, Menu, X, Calendar, Users, UserCheck, Wallet, LogIn } from 'lucide-react';
import { Youtube } from './BrandIcons';
import ThemeToggle from './ThemeToggle';
import BhatiyaLogo from './BhatiyaLogo';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Yuva Committee', href: '/yuva-committee', icon: Users },
  { label: 'Members', href: '/members', icon: UserCheck },
  { label: 'Contributions', href: '/contributions', icon: Wallet },
  { label: 'Events', href: '/events', icon: Calendar },
  { label: 'Videos', href: '/videos', icon: Video },
  { label: 'Gallery', href: '/gallery', icon: ImageIcon },
  { label: 'Admin Studio', href: '/admin', icon: Shield },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled ? 'glass-nav shadow-md py-2.5' : 'bg-background/90 backdrop-blur-md border-b border-border/80 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center focus:outline-none focus:ring-2 focus:ring-primary/40 rounded-xl transition-transform hover:scale-[1.02]"
            aria-label="Bhatiya Parivar Home"
          >
            <BhatiyaLogo size="md" variant="full" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-surface/90 border border-border/80 shadow-xs backdrop-blur-md">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-sm shadow-orange-500/25'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover/80'
                  }`}
                >
                  {Icon && <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-text-muted'}`} />}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Bar */}
          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              href="/member/dashboard"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-700 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Member Portal</span>
            </Link>

            <Link
              href="/events"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/15 border border-primary/20 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Upcoming Events</span>
            </Link>

            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 shadow-sm shadow-rose-600/30 hover:shadow-rose-600/40 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
            >
              <Youtube className="w-3.5 h-3.5 fill-white" />
              <span>Channel</span>
            </a>
            <ThemeToggle />
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl border border-border bg-surface text-text-secondary hover:text-text-primary transition-colors focus:ring-2 focus:ring-primary/40"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 p-4 rounded-3xl border border-border bg-surface/95 backdrop-blur-xl shadow-2xl space-y-2 animate-in slide-in-from-top-3 fade-in duration-200">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white font-semibold shadow-sm'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-3 border-t border-border mt-2 space-y-2">
              <Link
                href="/member/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl text-sm font-semibold text-emerald-700 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20"
              >
                <LogIn className="w-4 h-4" />
                <span>Member Portal & Contributions</span>
              </Link>
              <Link
                href="/events"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/15 border border-primary/20"
              >
                <Calendar className="w-4 h-4" />
                <span>Explore Events & Celebrations</span>
              </Link>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl text-sm font-semibold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 shadow-sm"
              >
                <Youtube className="w-4 h-4 fill-white" />
                <span>Visit YouTube Channel</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
