'use client';

import React from 'react';
import Link from 'next/link';
import { Home, Users, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { PublicFamilySummary } from '@/types/family';
import { PublicYuvaCommitteeMember } from '@/lib/yuva-committee-db';
import { BlurFade } from '@/components/magicui/blur-fade';
import { MagicCard } from '@/components/magicui/magic-card';

interface CommunityHighlightsSectionProps {
  families: PublicFamilySummary[];
  committeeMembers: PublicYuvaCommitteeMember[];
  familiesEnabled: boolean;
  loading?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CommunityHighlightsSection({
  families,
  committeeMembers,
  familiesEnabled,
  loading = false,
}: CommunityHighlightsSectionProps) {
  const recentFamilies = families.slice(0, 4);
  const topCommitteeMembers = committeeMembers.slice(0, 4);

  return (
    <section className="py-20 lg:py-24 border-t border-border bg-white dark:bg-background relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <BlurFade inView>
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-[#FAF8F2] dark:bg-surface text-[#142B4A] dark:text-[#D4A84F] border border-[#D4A84F]/40">
              <Users className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>Community Directory Highlights</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#142B4A] dark:text-text-primary tracking-tight">
              Connected Families & Committee Members
            </h2>
            <p className="text-sm text-[#64748B]">
              Publicly approved households and active Yuva Committee members strengthening Bhatiya Parivar across cities.
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recently Added Families */}
          <BlurFade delay={0.06} inView>
            <div className="p-6 sm:p-8 rounded-3xl border border-border bg-white dark:bg-surface shadow-xs space-y-6 h-full flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#E8EDF3] text-[#142B4A] flex items-center justify-center">
                      <Home className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-[#142B4A] dark:text-text-primary">Registered Families</h3>
                      <p className="text-xs text-[#64748B]">Publicly approved households</p>
                    </div>
                  </div>
                  <Link
                    href="/families"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline"
                  >
                    <span>Explore Families</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#D4A84F]" />
                  </Link>
                </div>

                {loading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-16 rounded-2xl bg-surface-subtle animate-pulse" />
                    ))}
                  </div>
                ) : !familiesEnabled || recentFamilies.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-dashed border-border bg-[#FAF8F2]/60 dark:bg-surface-subtle/50 text-center space-y-1.5">
                    <p className="text-xs font-semibold text-[#142B4A] dark:text-text-primary">No Public Families Available</p>
                    <p className="text-[11px] text-[#64748B]">
                      Approved public family profiles will appear here when enabled.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {recentFamilies.map((family) => (
                      <MagicCard key={family.id} className="p-4 bg-white dark:bg-surface">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#142B4A] dark:text-text-primary truncate">
                              {family.family_name}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-[#142B4A] bg-[#FAF8F2] border border-[#D4A84F]/40 px-2 py-0.5 rounded-md shrink-0">
                              {family.member_count} Members
                            </span>
                          </div>
                          <p className="text-[11px] text-[#263238] dark:text-text-secondary truncate">
                            Head: {family.family_head_name}
                          </p>
                          {(family.city || family.state) && (
                            <div className="flex items-center gap-1 text-[11px] text-[#64748B]">
                              <MapPin className="w-3 h-3 text-[#D4A84F] shrink-0" />
                              <span className="truncate">
                                {[family.city, family.state].filter(Boolean).join(', ')}
                              </span>
                            </div>
                          )}
                        </div>
                      </MagicCard>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border flex justify-end">
                <Link
                  href="/families"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#142B4A] hover:bg-[#1D3B61] transition-colors"
                >
                  <span>Browse Family Directory</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D4A84F]" />
                </Link>
              </div>
            </div>
          </BlurFade>

          {/* Real Yuva Committee Members from Supabase */}
          <BlurFade delay={0.12} inView>
            <div className="p-6 sm:p-8 rounded-3xl border border-border bg-white dark:bg-surface shadow-xs space-y-6 h-full flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#ECFDF5] text-[#2E7D5B] flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-[#142B4A] dark:text-text-primary">Yuva Committee Directory</h3>
                      <p className="text-xs text-[#64748B]">Verified Supabase committee records</p>
                    </div>
                  </div>
                  <Link
                    href="/members"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#142B4A] dark:text-[#D4A84F] hover:underline"
                  >
                    <span>View All Members</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#D4A84F]" />
                  </Link>
                </div>

                {topCommitteeMembers.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-dashed border-border bg-[#FAF8F2]/60 dark:bg-surface-subtle/50 text-center space-y-1.5">
                    <p className="text-xs font-semibold text-[#142B4A] dark:text-text-primary">No Active Committee Members</p>
                    <p className="text-[11px] text-[#64748B]">
                      Active Yuva Committee members will appear here once added.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {topCommitteeMembers.map((member) => (
                      <MagicCard key={member.id} className="p-4 bg-white dark:bg-surface">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl border border-[#D4A84F]/40 bg-[#142B4A] text-[#D4A84F] flex items-center justify-center font-bold text-xs shrink-0">
                            {getInitials(member.full_name)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#142B4A] dark:text-text-primary truncate">
                              {member.full_name}
                            </div>
                            <div className="text-[11px] font-semibold text-[#D4A84F] truncate">
                              {member.designation}
                            </div>
                            <div className="text-[10px] text-[#64748B]">
                              Since {member.joining_date ? member.joining_date.substring(0, 4) : '2026'}
                            </div>
                          </div>
                        </div>
                      </MagicCard>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border flex justify-end">
                <Link
                  href="/members"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#142B4A] hover:bg-[#1D3B61] transition-colors"
                >
                  <span>View All Committee Members</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D4A84F]" />
                </Link>
              </div>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
