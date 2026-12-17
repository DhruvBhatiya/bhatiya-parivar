import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import {
  Wallet,
  ShieldCheck,
  TrendingUp,
  Receipt,
  Users,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  FileCheck,
  Lock,
} from 'lucide-react';
import { getContributionSettings, getFinancialSummary } from '@/lib/yuva-db';
import { AnimatedGridPattern } from '@/components/magicui/animated-grid-pattern';
import { BorderBeam } from '@/components/magicui/border-beam';
import { ShimmerLink } from '@/components/magicui/shimmer-button';
import { BlurFade } from '@/components/magicui/blur-fade';

export const metadata: Metadata = {
  title: 'Monthly Contributions & Financial Transparency | Bhatiya Parivar Yuva Committee',
  description:
    'Learn about our transparent ₹50 monthly youth contribution system, funds allocation, audited expenses, and member digital receipts.',
};

export const instant = false;

export default async function ContributionsPublicPage() {
  const settings = await getContributionSettings();
  const summary = await getFinancialSummary();

  return (
    <div className="min-h-screen py-10 sm:py-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
        {/* Hero Section */}
        <BlurFade inView>
        <div className="relative rounded-3xl overflow-hidden border border-border bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-surface p-8 sm:p-14 text-center space-y-6 shadow-sm">
          <AnimatedGridPattern
            numSquares={24}
            maxOpacity={0.12}
            className="[mask-image:radial-gradient(600px_circle_at_center,white,transparent)] -z-10"
          />
          <BorderBeam size={140} duration={11} colorFrom="#ea580c" colorTo="#d97706" />
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-primary/10 text-primary border border-primary/20">
            <Wallet className="w-3.5 h-3.5" />
            <span>Collective Youth Power & Accountability</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-text-primary max-w-4xl mx-auto leading-tight">
            Transparent <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-600">₹{settings.amount} Monthly</span> Youth Contributions
          </h1>

          <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
            Every member contributes ₹{settings.amount} per month on or before the {settings.due_day}th. Funds power youth tournaments, medical emergencies, education scholarships, and Parivar cultural programs with 100% digital receipts.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <ShimmerLink
              href="/member/dashboard"
              className="gap-2 text-sm font-bold"
            >
              <Wallet className="w-4 h-4" />
              <span>Sign In to Pay / Download Receipts</span>
            </ShimmerLink>

            <Link
              href="/yuva-committee"
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold border border-border bg-surface hover:bg-surface-hover text-text-primary transition-all shadow-xs"
            >
              <Users className="w-4 h-4 text-primary" />
              <span>Explore Committee Leadership</span>
            </Link>
          </div>
        </div>
        </BlurFade>

        {/* Live Financial Transparency Dashboard */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Public Financial Ledger</span>
            <h2 className="text-2xl sm:text-3xl font-black text-text-primary">
              Live Transparency Summary ({summary.currentYear})
            </h2>
            <p className="text-xs text-text-secondary">
              Updated in real-time as payments and verified expenses are recorded.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
              <span className="text-xs font-semibold text-text-muted uppercase">Verified Collections</span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600">
                ₹{summary.totalCollected.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-text-secondary">All digital & cash verified dues</p>
            </div>

            <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
              <span className="text-xs font-semibold text-text-muted uppercase">Approved Expenses</span>
              <div className="text-2xl sm:text-3xl font-black text-rose-600">
                ₹{summary.totalExpenses.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-text-secondary">Audited social & event costs</p>
            </div>

            <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
              <span className="text-xs font-semibold text-text-muted uppercase">Available Balance</span>
              <div className="text-2xl sm:text-3xl font-black text-primary">
                ₹{summary.availableBalance.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-emerald-600 font-medium">Safe in Parivar Yuva Fund</p>
            </div>

            <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
              <span className="text-xs font-semibold text-text-muted uppercase">Active Contributors</span>
              <div className="text-2xl sm:text-3xl font-black text-text-primary">
                {summary.totalActiveMembers} Members
              </div>
              <p className="text-[11px] text-text-secondary">Generating ₹{summary.totalActiveMembers * settings.amount}/mo</p>
            </div>
          </div>
        </div>

        {/* How It Works & Transparency Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="p-8 rounded-3xl border border-border bg-surface space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">1. Dues Generated on 1st</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Every active youth member receives an automated monthly ₹{settings.amount} due on the 1st of each month with a scheduled due date of the {settings.due_day}th.
            </p>
          </div>

          <div className="p-8 rounded-3xl border border-border bg-surface space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">2. UPI & Offline Modes</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Pay in seconds using UPI (Google Pay, PhonePe, Paytm) or handover cash/bank transfer directly to committee treasurers.
            </p>
          </div>

          <div className="p-8 rounded-3xl border border-border bg-surface space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
              <Receipt className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">3. Instant Digital Receipt</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Every verified transaction produces an authentic, numbered receipt (e.g. BP-REC-2025-0012) downloadable as PDF anytime from the member portal.
            </p>
          </div>
        </div>

        {/* FAQs */}
        <div className="p-8 sm:p-12 rounded-3xl border border-border bg-surface space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl font-black text-text-primary">Frequently Asked Questions</h2>
            <p className="text-xs text-text-secondary">Everything you need to know about Bhatiya Parivar Yuva contributions.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
            <div className="p-5 rounded-2xl bg-surface-subtle/60 border border-border space-y-2">
              <h3 className="font-bold text-text-primary text-sm">Who is eligible to contribute?</h3>
              <p className="text-text-secondary">
                All approved active youth members of the Bhatiya Parivar Yuva Committee contribute ₹{settings.amount} monthly.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-surface-subtle/60 border border-border space-y-2">
              <h3 className="font-bold text-text-primary text-sm">Can I pay in advance or clear multiple months?</h3>
              <p className="text-text-secondary">
                Yes! Members can view pending months and clear single or multiple monthly contributions either online or offline.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-surface-subtle/60 border border-border space-y-2">
              <h3 className="font-bold text-text-primary text-sm">Where are these funds utilized?</h3>
              <p className="text-text-secondary">
                Funds are exclusively utilized for youth sports events (Bhatiya Premier League), career guidance workshops, sammelan arrangements, and emergency medical aid for parivar families.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-surface-subtle/60 border border-border space-y-2">
              <h3 className="font-bold text-text-primary text-sm">How do I verify my payments?</h3>
              <p className="text-text-secondary">
                Log into the Member Portal using your registered email to view complete payment history and download all verified digital receipts.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

