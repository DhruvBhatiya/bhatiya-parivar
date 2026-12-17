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
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-1 h-5 rounded-full bg-[#D4A84F]" aria-hidden="true" />
          <h2
            id="yuva-committee"
            className="scroll-mt-20 font-heading text-xl sm:text-2xl font-bold text-[#142B4A]"
          >
            Yuva Committee
          </h2>
        </div>

        <Link
          href="/members"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#142B4A] hover:text-[#D4A84F] transition-colors self-start sm:self-auto"
        >
          <span>View All Committee Members ({committeeMembers.length})</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#D4A84F]" />
        </Link>
      </div>

      {leaders.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-[#EAEAEA] bg-[#FFFFFF] text-center space-y-2">
          <Users className="w-8 h-8 text-[#64748B] mx-auto" />
          <h3 className="text-sm font-bold text-[#142B4A]">
            No Active Committee Members Found
          </h3>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            Active Yuva Committee members added in the Supabase registry will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {leaders.slice(0, 6).map((leader, idx) => (
            <BlurFade key={leader.id} delay={0.04 * idx} inView>
              <div className="p-4 h-full flex flex-col justify-between bg-[#FFFFFF] rounded-xl border border-[#EAEAEA] hover:border-[#D4A84F]/60 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg border border-[#D4A84F]/50 bg-[#FFFFFF] text-[#142B4A] flex items-center justify-center font-bold text-sm tracking-wide shrink-0">
                    {getInitials(leader.full_name)}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#EAEAEA] bg-[#FAF8F2] text-[10px] font-semibold uppercase tracking-wider text-[#142B4A]">
                      <ShieldCheck className="w-3 h-3 text-[#D4A84F] shrink-0" />
                      <span className="truncate">{leader.designation}</span>
                    </span>
                    <h3 className="text-sm font-semibold text-[#142B4A] line-clamp-1 mt-1">
                      {leader.full_name}
                    </h3>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-[#EAEAEA] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                    <Calendar className="w-3 h-3 text-[#D4A84F]" />
                    <span>Since {leader.joining_date ? leader.joining_date.substring(0, 4) : '2026'}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FFFFFF] text-[#2E7D5B] border border-[#EAEAEA]">
                    Active
                  </span>
                </div>
              </div>
            </BlurFade>
          ))}
        </div>
      )}
    </section>
  );
}
