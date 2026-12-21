import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';
import {
  Users,
  Target,
  HeartHandshake,
  Calendar,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  Wallet,
  TrendingUp,
  UserCheck,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { getContributionSettings } from '@/lib/yuva-db';
import { listPublicYuvaCommitteeMembers } from '@/lib/yuva-committee-db';
import { AnimatedGridPattern } from '@/components/magicui/animated-grid-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { MagicCard } from '@/components/magicui/magic-card';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { ShimmerLink } from '@/components/magicui/shimmer-button';
import PageSection from '@/components/layout/PageSection';

export const metadata: Metadata = {
  title: 'Yuva Committee | Bhatiya Parivar',
  description:
    'Meet the dedicated youth committee leading social initiatives, cultural heritage preservation, and transparent community development across the Bhatiya Parivar.',
  openGraph: {
    title: 'Bhatiya Parivar - Yuva Committee',
    description: 'Empowering youth leadership, cultural unity, and transparent social welfare.',
  },
};

export const instant = false;

export default async function YuvaCommitteePage() {
  const members = await listPublicYuvaCommitteeMembers();
  const settings = await getContributionSettings();

  const totalMembers = members.length;
  const activeLeaders = members.slice(0, 4);

  return (
    <div className="min-h-screen w-full">
      <PageSection index={0}>
        {/* Hero Section */}
        <BlurFade inView>
        <div className="relative rounded-3xl overflow-hidden border border-border bg-gradient-to-br from-[#FAF8F2] via-white to-[#E8EDF3]/50 dark:from-[#112238] dark:via-[#142B4A] dark:to-[#0A1524] p-8 sm:p-12 lg:p-16 text-center space-y-6 shadow-sm">
          <AnimatedGridPattern
            numSquares={24}
            maxOpacity={0.12}
            className="[mask-image:radial-gradient(600px_circle_at_center,white,transparent)] -z-10"
          />
          <BorderBeam size={140} duration={11} colorFrom="#142B4A" colorTo="#D4A84F" />
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-primary/10 text-primary border border-primary/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Youth Leadership & Community Empowerment</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-text-primary tracking-tight max-w-4xl mx-auto leading-tight">
            Bhatiya Parivar <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#142B4A] via-[#1D3B61] to-[#D4A84F] dark:from-[#F8FAFC] dark:to-[#D4A84F]">Yuva Committee</span>
          </h1>

          <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
            United in service, cultural pride, and youth excellence. Driving community welfare, sports camps, educational guidance, and transparent collective support.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <ShimmerLink
              href="/signup"
              className="gap-2 text-sm font-bold"
            >
              <Users className="w-4 h-4" />
              <span>Join Yuva Committee</span>
            </ShimmerLink>

            <Link
              href="/contributions"
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold border border-border bg-surface hover:bg-surface-hover text-text-primary transition-all shadow-xs"
            >
              <Wallet className="w-4 h-4 text-primary" />
              <span>₹50 Contribution Portal</span>
            </Link>
          </div>

          {/* Key Metric Highlights */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-border/80 max-w-4xl mx-auto text-left">
            <div className="p-4 rounded-2xl bg-surface/85 border border-border backdrop-blur-xs">
              <span className="text-xs font-semibold text-text-muted uppercase">Active Members</span>
              <div className="text-2xl sm:text-3xl font-black text-text-primary mt-1">
                <NumberTicker value={totalMembers} />
              </div>
              <span className="text-[11px] text-emerald-600 font-medium">Verified Parivar Youth</span>
            </div>
            <div className="p-4 rounded-2xl bg-surface/85 border border-border backdrop-blur-xs">
              <span className="text-xs font-semibold text-text-muted uppercase">Monthly Dues</span>
              <div className="text-2xl sm:text-3xl font-black text-primary mt-1">
                ₹<NumberTicker value={settings.amount} />
              </div>
              <span className="text-[11px] text-text-secondary font-medium">Per Member / Month</span>
            </div>
            <div className="p-4 rounded-2xl bg-surface/85 border border-border backdrop-blur-xs">
              <span className="text-xs font-semibold text-text-muted uppercase">Annual Fund Goal</span>
              <div className="text-2xl sm:text-3xl font-black text-amber-600 mt-1">
                ₹<NumberTicker value={totalMembers * settings.amount * 12} />
              </div>
              <span className="text-[11px] text-text-secondary font-medium">100% Social Initiatives</span>
            </div>
            <div className="p-4 rounded-2xl bg-surface/85 border border-border backdrop-blur-xs">
              <span className="text-xs font-semibold text-text-muted uppercase">Fund Transparency</span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">
                <NumberTicker value={100} />%
              </div>
              <span className="text-[11px] text-emerald-600 font-medium">Audited & Digital Receipts</span>
            </div>
          </div>
        </div>
        </BlurFade>
      </PageSection>

      <PageSection index={1}>
        {/* Vision & Mission Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <MagicCard className="p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-text-primary">Our Vision</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              To build an empowered, interconnected community network where every youth finds mentorship, opportunities, and cultural solidarity.
            </p>
          </MagicCard>

          <MagicCard className="p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-text-primary">Our Mission</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Promote social welfare, organize youth sports tournaments, assist underprivileged parivar families, and maintain complete financial accountability.
            </p>
          </MagicCard>

          <MagicCard className="p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-text-primary">Financial Trust</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Every ₹50 monthly contribution is digitally accounted for with instant GST-ready digital receipts, transparent expenses, and regular community audits.
            </p>
          </MagicCard>
        </div>
      </PageSection>

      <PageSection index={2}>
        {/* Committee Activities */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-text-primary">Key Committee Activities</h2>
            <p className="text-sm text-text-secondary">
              Active initiatives and programs managed throughout the calendar year by our youth leaders.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Bhatiya Premier League',
                desc: 'Annual cricket tournament bringing together teams from across Gujarat cities.',
                tag: 'Sports & Unity',
              },
              {
                title: 'Career & Higher Studies Guidance',
                desc: 'Workshops for youth in engineering, medical, civil services and IT careers.',
                tag: 'Youth Mentorship',
              },
              {
                title: 'Heritage Sammelan Support',
                desc: 'Managing stage, hospitality, and volunteer logistics during Parivar sammelans.',
                tag: 'Parivar Service',
              },
              {
                title: 'Emergency Medical & Welfare',
                desc: 'Aid fund for community emergency medical expenses and student scholarships.',
                tag: 'Social Welfare',
              },
            ].map((activity, idx) => (
              <MagicCard key={idx} className="p-6 space-y-3">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-primary/10 text-primary uppercase">
                  {activity.tag}
                </span>
                <h3 className="text-base font-bold text-text-primary">{activity.title}</h3>
                <p className="text-xs text-text-secondary leading-relaxed">{activity.desc}</p>
              </MagicCard>
            ))}
          </div>
        </div>
      </PageSection>

      <PageSection index={3}>
        {/* Featured Committee Members */}
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Office Bearers & Leaders</span>
              <h2 className="text-2xl sm:text-3xl font-black text-text-primary mt-1">Featured Yuva Leaders</h2>
            </div>
            <Link
              href="/members"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-hover hover:underline"
            >
              <span>Explore All {totalMembers} Members</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {activeLeaders.length === 0 ? (
            <div className="p-10 rounded-3xl border border-dashed border-border bg-surface text-center space-y-2">
              <Users className="w-8 h-8 text-text-muted mx-auto" />
              <p className="text-sm font-bold text-text-primary">No committee members added yet</p>
              <p className="text-xs text-text-secondary">
                Committee members added in the admin database will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {activeLeaders.map((leader, idx) => (
                <BlurFade key={leader.id} delay={0.05 * idx} inView>
                <MagicCard
                  className="group overflow-hidden flex flex-col h-full"
                >
                  <div className="relative aspect-square w-full bg-surface-subtle overflow-hidden flex items-center justify-center">
                    <span className="text-5xl font-black text-primary/30">
                      {leader.full_name.charAt(0).toUpperCase()}
                    </span>
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-surface/90 backdrop-blur-md text-text-primary border border-border shadow-xs">
                      {leader.designation}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wide text-primary">
                        {leader.designation}
                      </span>
                      <h3 className="text-base font-bold text-text-primary mt-0.5 line-clamp-1">{leader.full_name}</h3>
                    </div>

                    <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                      <span className="text-text-muted text-[11px]">Since {leader.joining_date.substring(0, 4)}</span>
                      <span className="font-semibold text-emerald-600 text-[11px]">Active</span>
                    </div>
                  </div>
                </MagicCard>
                </BlurFade>
              ))}
            </div>
          )}
        </div>
      </PageSection>

      <PageSection index={4} noBorder>
        {/* Join CTA Banner */}
        <div className="rounded-3xl border border-border bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 text-white p-8 sm:p-12 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-black">Are You a Bhatiya Parivar Youth?</h2>
            <p className="text-sm text-white/90 max-w-xl">
              Become an active member of our Yuva Committee. Join hands in organizing community celebrations, sports, social drives, and contributing ₹50/month for collective growth.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="px-6 py-3 rounded-2xl text-xs font-bold text-orange-700 bg-white hover:bg-orange-50 shadow-md transition-transform hover:scale-105 active:scale-95"
            >
              Register as Member
            </Link>
            <Link
              href="/member/dashboard"
              className="px-6 py-3 rounded-2xl text-xs font-bold text-white bg-black/20 hover:bg-black/30 border border-white/30 backdrop-blur-md transition-colors"
            >
              Member Sign In
            </Link>
          </div>
        </div>
      </PageSection>
    </div>
  );
}

