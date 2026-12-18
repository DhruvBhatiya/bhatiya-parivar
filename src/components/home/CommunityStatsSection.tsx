'use client';

import React from 'react';
import { Users, Home, Calendar, Award, BarChart3 } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { MagicCard } from '@/components/magicui/magic-card';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { useLanguage } from '@/i18n/LanguageContext';

interface CommunityStatsSectionProps {
  totalMembers: number;
  totalFamilies: number;
  totalEvents: number;
  yuvaMembersCount: number;
  loading?: boolean;
}

export default function CommunityStatsSection({
  totalMembers,
  totalFamilies,
  totalEvents,
  yuvaMembersCount,
  loading = false,
}: CommunityStatsSectionProps) {
  const { messages } = useLanguage();
  const stats = [
    {
      label: messages.stats.totalMembers,
      value: totalMembers,
      emptyText: 'No public members yet',
      subText: 'Verified community profiles',
      icon: Users,
      color: 'text-[#142B4A] bg-[#E8EDF3] border-[#E2E8F0]',
    },
    {
      label: messages.stats.registeredFamilies,
      value: totalFamilies,
      emptyText: 'No public families yet',
      subText: 'Connected parivar households',
      icon: Home,
      color: 'text-[#142B4A] bg-[#FAF8F2] border-[#D4A84F]/40',
    },
    {
      label: messages.stats.communityEvents,
      value: totalEvents,
      emptyText: 'No published events yet',
      subText: 'Sammelans & celebrations',
      icon: Calendar,
      color: 'text-[#142B4A] bg-[#E8EDF3] border-[#E2E8F0]',
    },
    {
      label: messages.stats.yuvaCommittee,
      value: yuvaMembersCount,
      emptyText: 'No active committee members',
      subText: 'Active youth leaders',
      icon: Award,
      color: 'text-[#2E7D5B] bg-[#ECFDF5] border-[#2E7D5B]/20',
    },
  ];

  return (
    <section className="space-y-4 relative">
      <div className="flex items-center gap-2.5">
        <span className="w-1 h-5 rounded-full bg-[#D4A84F]" aria-hidden="true" />
        <h2
          id="community-highlights"
          className="scroll-mt-20 font-heading text-xl sm:text-2xl font-bold text-[#142B4A]"
        >
          {messages.stats.heading}
        </h2>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <BlurFade key={stat.label} delay={0.04 * idx} inView>
              <div className="p-4 sm:p-5 h-full rounded-xl border border-[#EAEAEA] bg-[#FFFFFF]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] flex items-center justify-center shrink-0 text-[#D4A84F]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xl sm:text-2xl font-bold text-[#142B4A] tracking-tight leading-none">
                      {loading ? (
                        <span className="inline-block w-12 h-6 rounded bg-[#F7F7F7] animate-pulse" />
                      ) : stat.value > 0 ? (
                        <NumberTicker value={stat.value} />
                      ) : (
                        <span>0</span>
                      )}
                    </div>
                    <div className="text-xs font-medium text-[#64748B] truncate mt-1">
                      {stat.label}
                    </div>
                  </div>
                </div>
              </div>
            </BlurFade>
          );
        })}
      </div>
    </section>
  );
}
