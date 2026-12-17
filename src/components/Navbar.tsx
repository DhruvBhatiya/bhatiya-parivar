'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Calendar, Users, Home, Info, Image as ImageIcon, Phone, LogIn, UserPlus, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Youtube } from './BrandIcons';
import ThemeToggle from './ThemeToggle';
import BhatiyaLogo from './BhatiyaLogo';

const navItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'About', href: '/#about', icon: Info },
  { label: 'Families', href: '/families', icon: Users },
  { label: 'Events', href: '/events', icon: Calendar },
  { label: 'Jobs', href: '/jobs', icon: Briefcase },
  { label: 'Gallery', href: '/gallery', icon: ImageIcon },
  { label: 'Yuva Committee', href: '/yuva-committee', icon: Users },
  { label: 'Contact', href: '/#contact', icon: Phone },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Hide public navbar inside the separate Admin Panel routes
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isAdminRoute) {
    return null;
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${scrolled ? 'glass-nav shadow-md py-2.5' : 'bg-background/90 backdrop-blur-md border-b border-border/80 py-3.5'
        }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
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
          <nav className="hidden xl:flex items-center gap-0.5 p-1 rounded-2xl bg-surface/90 border border-border/80 shadow-xs backdrop-blur-md">
            {navItems.map((item) => {
              const isHashLink = item.href.startsWith('/#');
              const isActive = !isHashLink && (pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap ${isActive
                    ? 'text-white'
                    : 'text-[#142B4A] dark:text-text-secondary hover:text-[#D4A84F] hover:bg-[#FAF8F2] dark:hover:bg-surface-hover/80'
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[#142B4A] shadow-sm shadow-[#142B4A]/20 -z-10"
                    />
                  )}
                  {Icon && <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#D4A84F]' : 'text-[#64748B]'}`} />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Bar - Separate Family & Yuva Committee Portals */}
          <div className="hidden xl:flex items-center gap-2">
            <Link
              href="/family/login"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#142B4A] dark:text-text-primary bg-white dark:bg-surface hover:bg-[#FAF8F2] dark:hover:bg-surface-hover border border-[#E2E8F0] dark:border-border transition-all duration-200 whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>Family Login</span>
            </Link>

            <Link
              href="/family/register"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-[#142B4A] hover:bg-[#1D3B61] shadow-sm shadow-[#142B4A]/20 transition-all duration-200 whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>Family Register</span>
            </Link>

            <Link
              href="/yuva-committee/login"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#142B4A] bg-[#D4A84F]/20 hover:bg-[#D4A84F]/30 border border-[#D4A84F]/40 transition-all duration-200 whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5 text-[#142B4A]" />
              <span>Committee Login</span>
            </Link>

            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 shadow-sm shadow-rose-600/30 transition-all duration-200 whitespace-nowrap cursor-pointer"
              aria-label="YouTube Channel"
            >
              <Youtube className="w-3.5 h-3.5 fill-white" />
            </a>
            <ThemeToggle />
          </div>

          {/* Mobile Menu Button */}
          <div className="flex xl:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl border border-border bg-surface text-text-secondary hover:text-text-primary transition-colors focus:ring-2 focus:ring-primary/40 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="xl:hidden mt-3 p-4 rounded-3xl border border-border bg-surface/95 backdrop-blur-xl shadow-2xl space-y-2"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {navItems.map((item) => {
                  const isHashLink = item.href.startsWith('/#');
                  const isActive = !isHashLink && (pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)));
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium transition-all ${isActive
                        ? 'bg-[#142B4A] text-white font-semibold shadow-sm'
                        : 'text-[#142B4A] dark:text-text-secondary hover:text-[#D4A84F] hover:bg-[#FAF8F2] dark:hover:bg-surface-hover'
                        }`}
                    >
                      {Icon && <Icon className="w-4 h-4" />}
                      {item.label}
                    </Link>
                  );
                })}
              </div>
              <div className="pt-3 border-t border-border mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Link
                  href="/family/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl text-sm font-semibold text-[#142B4A] dark:text-text-primary bg-surface-subtle hover:bg-surface-hover border border-border"
                >
                  <LogIn className="w-4 h-4 text-[#D4A84F]" />
                  <span>Family Login</span>
                </Link>
                <Link
                  href="/family/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl text-sm font-bold text-white bg-[#142B4A] hover:bg-[#1D3B61] shadow-sm"
                >
                  <UserPlus className="w-4 h-4 text-[#D4A84F]" />
                  <span>Family Register</span>
                </Link>
                <Link
                  href="/yuva-committee/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl text-sm font-semibold text-[#142B4A] bg-[#D4A84F]/20 border border-[#D4A84F]/40"
                >
                  <LogIn className="w-4 h-4 text-[#142B4A]" />
                  <span>Committee Login</span>
                </Link>
                <Link
                  href="/yuva-committee/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl text-sm font-semibold text-[#142B4A] bg-[#FAF8F2] border border-[#E2E8F0]"
                >
                  <UserPlus className="w-4 h-4 text-[#D4A84F]" />
                  <span>Committee Register</span>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
