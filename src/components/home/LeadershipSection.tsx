'use client';

import React from 'react';
import Link from 'next/link';
import { Award, ArrowRight, ShieldCheck, Users, Calendar } from 'lucide-react';
import { PublicYuvaCommitteeMember } from '@/lib/yuva-committee-db';
import { BlurFade } from '@/components/magicui/blur-fade';
import { MagicCard } from '@/components/magicui/magic-card';

interface LeadershipSectionProps {
  committeeMembers: PublicYuvaCommitteeMember[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function LeadershipSection({ committeeMembers }: LeadershipSectionProps) {
  const leaders = committeeMembers.slice(0, 8);

  return (
    <section className="py-20 lg:py-24 border-t border-border bg-[#FAF8F2] dark:bg-surface-subtle/40 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <BlurFade inView>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-white dark:bg-surface text-[#142B4A] dark:text-[#D4A84F] border border-[#D4A84F]/40 shadow-2xs">
                <Award className="w-3.5 h-3.5 text-[#D4A84F]" />
                <span>Yuva Committee & Leadership</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-[#142B4A] dark:text-text-primary tracking-tight">
                Yuva Committee Members
              </h2>
              <p className="text-sm text-[#263238] dark:text-text-secondary max-w-2xl">
                Verified office bearers and committee members from our community registry, ordered by designation hierarchy.
              </p>
            </div>

            <Link
              href="/members"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#142B4A] hover:bg-[#1D3B61] shadow-sm transition-all self-start sm:self-auto"
            >
              <span>View All Committee Members ({committeeMembers.length})</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#D4A84F]" />
            </Link>
          </div>
        </BlurFade>

        {leaders.length === 0 ? (
          <div className="p-10 rounded-3xl border border-dashed border-border bg-white dark:bg-surface text-center space-y-3">
            <Users className="w-10 h-10 text-text-muted mx-auto" />
            <h3 className="text-base font-bold text-[#142B4A] dark:text-text-primary">
              No Active Committee Members Found
            </h3>
            <p className="text-xs text-[#64748B] max-w-md mx-auto">
              Active Yuva Committee members added in the Supabase registry will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {leaders.map((leader, idx) => (
              <BlurFade key={leader.id} delay={0.04 * idx} inView>
                <MagicCard className="p-6 h-full flex flex-col justify-between bg-white dark:bg-surface hover:-translate-y-1">
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl border border-[#D4A84F]/40 bg-gradient-to-br from-[#142B4A] to-[#1D3B61] text-[#D4A84F] flex items-center justify-center font-black text-lg tracking-wide shadow-xs shrink-0">
                        {getInitials(leader.full_name)}
                      </div>
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FAF8F2] dark:bg-surface-subtle border border-[#D4A84F]/40 text-[10px] font-bold uppercase tracking-wider text-[#142B4A] dark:text-[#D4A84F]">
                          <ShieldCheck className="w-3 h-3 text-[#D4A84F] shrink-0" />
                          <span className="truncate">{leader.designation}</span>
                        </span>
                        <h3 className="text-base font-bold text-[#142B4A] dark:text-text-primary line-clamp-2 mt-1.5 leading-snug">
                          {leader.full_name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-border/80 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
                      <Calendar className="w-3.5 h-3.5 text-[#D4A84F]" />
                      <span>Since {leader.joining_date ? leader.joining_date.substring(0, 4) : '2026'}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#2E7D5B] border border-[#2E7D5B]/20">
                      Active
                    </span>
                  </div>
                </MagicCard>
              </BlurFade>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
