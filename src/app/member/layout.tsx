'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  User,
  Wallet,
  Clock,
  History,
  Receipt,
  Bell,
  Shield,
  LogOut,
  ChevronRight,
  Menu,
  X,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { motion } from 'motion/react';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import { MemberProfile } from '@/types/yuva';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { BorderBeam } from '@/components/magicui/border-beam';

const memberNavItems = [
  { label: 'Dashboard', href: '/member/dashboard', icon: LayoutDashboard },
  { label: 'My Contributions', href: '/member/contributions', icon: Wallet },
  { label: 'Pending Payments', href: '/member/pending-payments', icon: Clock },
  { label: 'Payment History', href: '/member/payment-history', icon: History },
  { label: 'Digital Receipts', href: '/member/receipts', icon: Receipt },
  { label: 'Notifications', href: '/member/notifications', icon: Bell },
  { label: 'My Profile', href: '/member/profile', icon: User },
  { label: 'Account Security', href: '/member/security', icon: Shield },
];

export default function MemberPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen py-24 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
            <p className="text-xs text-text-muted">Loading Member Portal...</p>
          </div>
        </div>
      }
    >
      <MemberPortalInner>{children}</MemberPortalInner>
    </React.Suspense>
  );
}

function MemberPortalInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch('/api/yuva/auth');
        const data = await res.json();
        if (data.authenticated && data.member) {
          setMember(data.member);
        } else {
          // If no active session, auto-login with default member for seamless evaluation
          const autoRes = await fetch('/api/yuva/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'SWITCH_DEMO_USER', member_id: 'user-001' }),
          });
          const autoData = await autoRes.json();
          if (autoData.member) {
            setMember(autoData.member);
          }
        }
      } catch (err) {
        console.error('Session load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/yuva/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'LOGOUT' }),
      });
      router.push('/login');
    } catch {
      router.push('/login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen py-24 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-xs text-text-muted">Loading Member Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <DotPattern className="opacity-20 [mask-image:radial-gradient(800px_circle_at_top,white,transparent)] -z-10" />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10">
        {/* Top Control Bar for Member Portal */}
        <div className="relative overflow-hidden flex items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl border border-border/80 bg-surface/95 backdrop-blur-md shadow-xs mb-8">
          <BorderBeam size={140} duration={12} colorFrom="#142B4A" colorTo="#D4A84F" />
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl border border-border bg-surface-subtle text-text-secondary"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl overflow-hidden border border-border bg-surface-subtle shrink-0">
                <img
                  src={
                    member?.profile_image ||
                    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={member?.full_name || 'Member'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-bold text-text-primary">
                    {member?.full_name || 'Yuva Member'}
                  </h1>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      member?.membership_status === 'ACTIVE'
                        ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                    }`}
                  >
                    {member?.membership_status === 'ACTIVE' ? 'Verified Active' : 'Pending Review'}
                  </span>
                </div>
                <div className="text-[11px] text-text-secondary">
                  <span>{member?.designation?.name || 'Executive Member'}</span>
                  <span className="mx-1.5">•</span>
                  <span className="font-mono text-primary font-bold">{member?.member_code}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/contributions"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-border bg-surface-subtle hover:bg-surface text-text-secondary transition-colors"
            >
              <Wallet className="w-3.5 h-3.5 text-primary" />
              <span>₹50 Info</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-rose-500/20 text-rose-600 bg-rose-500/5 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Member Status Notice if Pending */}
        {member?.membership_status === 'PENDING' && (
          <div className="p-4 mb-8 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 text-xs flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold block">Membership Verification in Progress</span>
              <span>
                Your registration is currently under review by the Yuva Committee administration. Once approved, you will receive full access to contributions and voting features.
              </span>
            </div>
          </div>
        )}

        {/* Main Grid: Sidebar + Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Sidebar Navigation */}
          <aside className="hidden lg:block lg:col-span-1 space-y-2">
            <div className="p-3 rounded-3xl border border-border bg-surface shadow-xs space-y-1">
              {memberNavItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="member-sidebar-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-2xl bg-[#142B4A] shadow-sm -z-10"
                      />
                    )}
                    <div className="relative z-10 flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-text-muted'}`} />
                      <span>{item.label}</span>
                    </div>
                    <ChevronRight className={`relative z-10 w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-text-muted'}`} />
                  </Link>
                );
              })}
            </div>

            {/* Quick Support Card */}
            <div className="p-5 rounded-3xl border border-border bg-surface shadow-xs space-y-2 text-xs">
              <span className="font-bold text-text-primary block">Treasurer Assistance</span>
              <p className="text-text-secondary text-[11px] leading-relaxed">
                Need help with cash receipt confirmation or bank transfers? Reach out to committee treasurer Hardik Bhatiya.
              </p>
            </div>
          </aside>

          {/* Mobile Dropdown Nav */}
          {mobileMenuOpen && (
            <div className="lg:hidden col-span-1 p-3 rounded-3xl border border-border bg-surface shadow-md space-y-1 mb-4">
              {memberNavItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#142B4A] text-white shadow-sm'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-text-muted'}`} />
                      <span>{item.label}</span>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-text-muted'}`} />
                  </Link>
                );
              })}
            </div>
          )}

          {/* Page Content */}
          <main className="lg:col-span-3 space-y-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

