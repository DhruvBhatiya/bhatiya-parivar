'use client';

import React from 'react';
import { Users, Home, Calendar, Award, BarChart3 } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { MagicCard } from '@/components/magicui/magic-card';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { DotPattern } from '@/components/magicui/dot-pattern';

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
  const stats = [
    {
      label: 'Total Members',
      value: totalMembers,
      emptyText: 'No public members yet',
      subText: 'Verified community profiles',
      icon: Users,
      color: 'text-[#142B4A] bg-[#E8EDF3] border-[#E2E8F0]',
    },
    {
      label: 'Registered Families',
      value: totalFamilies,
      emptyText: 'No public families yet',
      subText: 'Connected parivar households',
      icon: Home,
      color: 'text-[#142B4A] bg-[#FAF8F2] border-[#D4A84F]/40',
    },
    {
      label: 'Community Events',
      value: totalEvents,
      emptyText: 'No published events yet',
      subText: 'Sammelans & celebrations',
      icon: Calendar,
      color: 'text-[#142B4A] bg-[#E8EDF3] border-[#E2E8F0]',
    },
    {
      label: 'Yuva Committee',
      value: yuvaMembersCount,
      emptyText: 'No active committee members',
      subText: 'Active youth leaders',
      icon: Award,
      color: 'text-[#2E7D5B] bg-[#ECFDF5] border-[#2E7D5B]/20',
    },
  ];

  return (
    <section className="py-16 lg:py-20 border-t border-border bg-surface/60 relative overflow-hidden">
      <DotPattern className="opacity-20 [mask-image:radial-gradient(650px_circle_at_center,white,transparent)] -z-10" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <BlurFade inView>
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Our Community in Numbers</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">
              Growing Together Across Generations
            </h2>
            <p className="text-sm text-text-secondary">
              Live community figures from our verified family directory, events archive, and Yuva Committee portal.
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <BlurFade key={stat.label} delay={0.05 * idx} inView>
                <MagicCard className="p-6 sm:p-7 h-full">
                  <div className="flex flex-col justify-between h-full space-y-4">
                    <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${stat.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">
                        {loading ? (
                          <span className="inline-block w-16 h-9 rounded-lg bg-surface-subtle animate-pulse" />
                        ) : stat.value > 0 ? (
                          <NumberTicker value={stat.value} />
                        ) : (
                          <span>0</span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-text-primary">{stat.label}</div>
                      <p className="text-xs text-text-muted">
                        {stat.value > 0 ? stat.subText : stat.emptyText}
                      </p>
                    </div>
                  </div>
                </MagicCard>
              </BlurFade>
            );
          })}
        </div>
      </div>
    </section>
  );
}
