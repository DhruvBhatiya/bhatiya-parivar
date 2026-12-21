'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, LogIn, UserPlus, ShieldCheck, Users, Lock, LayoutDashboard, LogOut } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import { COMMUNITY_SIDEBAR_ITEMS } from './sidebar-config';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuthSession } from '@/components/auth/AuthProvider';

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
}

export default function MobileNavigation({ open, onClose }: MobileNavigationProps) {
  const pathname = usePathname();
  const { messages } = useLanguage();
  const { session, loading: authLoading, logout } = useAuthSession();

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#142B4A]/30 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#FFFFFF] border-r border-[#EAEAEA] shadow-xl flex flex-col z-50"
            aria-label="Mobile Community Navigation"
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#EAEAEA] shrink-0">
              <Link href="/" onClick={onClose}>
                <BhatiyaLogo size="sm" variant="full" />
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-[#64748B] hover:text-[#142B4A] hover:bg-[#F7F7F7] transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6 sidebar-scroll">
              <div>
                <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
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
                        onClick={onClose}
                        className={`relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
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
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#D4A84F]' : 'text-[#64748B]'
                          }`}
                        />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-[#EAEAEA] space-y-2">
                {!authLoading && session.authenticated ? (
                  <>
                    <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      {session.displayName || 'Account'}
                    </div>
                    {session.dashboardHref && (
                      <Link
                        href={session.dashboardHref}
                        onClick={onClose}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FAF8F2] border border-[#D4A84F]"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#D4A84F]" />
                        <span>Go to Dashboard</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        void logout('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-[#142B4A] hover:bg-[#1D3B61] cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-[#D4A84F]" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                <>
                <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {messages.nav.memberPortals}
                </div>
                <Link
                  href="/family/login"
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#142B4A] bg-[#FFFFFF] border border-[#EAEAEA] hover:bg-[#F7F7F7]"
                >
                  <LogIn className="w-4 h-4 text-[#D4A84F]" />
                  <span>{messages.nav.familyLogin}</span>
                </Link>
                <Link
                  href="/family/register"
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#D4A84F] hover:bg-[#FAF8F2]"
                >
                  <UserPlus className="w-4 h-4 text-[#D4A84F]" />
                  <span>{messages.nav.familyRegister}</span>
                </Link>
                <Link
                  href="/yuva-committee/login"
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#142B4A] bg-[#FFFFFF] border border-[#EAEAEA] hover:bg-[#F7F7F7]"
                >
                  <ShieldCheck className="w-4 h-4 text-[#D4A84F]" />
                  <span>{messages.nav.yuvaLogin}</span>
                </Link>
                <Link
                  href="/yuva-committee/register"
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#142B4A] bg-[#FFFFFF] border border-[#EAEAEA] hover:bg-[#F7F7F7]"
                >
                  <Users className="w-4 h-4 text-[#D4A84F]" />
                  <span>{messages.nav.yuvaRegister}</span>
                </Link>
                <Link
                  href="/admin/login"
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#142B4A] bg-[#FFFFFF] border border-[#EAEAEA] hover:bg-[#F7F7F7]"
                >
                  <Lock className="w-4 h-4 text-[#D4A84F]" />
                  <span>{messages.nav.adminLogin}</span>
                </Link>
                </>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
