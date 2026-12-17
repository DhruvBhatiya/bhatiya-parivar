import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { Users, UserPlus, Sparkles } from 'lucide-react';
import { getDesignations } from '@/lib/yuva-db';
import { listPublicYuvaCommitteeMembers } from '@/lib/yuva-committee-db';
import MembersDirectoryClient from '@/components/yuva/MembersDirectoryClient';
import { MemberProfile } from '@/types/yuva';

export const metadata: Metadata = {
  title: 'Members Directory | Bhatiya Parivar Yuva Committee',
  description:
    'Browse verified Yuva Committee members of Bhatiya Parivar, their designations, leadership roles, and community contributions.',
};

export const instant = false;

export default async function MembersPage() {
  const dbMembers = await listPublicYuvaCommitteeMembers();
  const designations = await getDesignations();
  const members: MemberProfile[] = dbMembers.map((m) => ({
    id: m.id,
    member_code: m.designation,
    full_name: m.full_name,
    email: '',
    mobile: '',
    designation_id: undefined,
    designation: {
      id: m.designation,
      name: m.designation,
      display_order: 1,
      created_at: m.joining_date,
    },
    membership_status: 'ACTIVE',
    joining_date: m.joining_date,
    is_public: true,
    show_contact_public: false,
    created_at: m.joining_date,
    updated_at: m.joining_date,
  }));

  return (
    <div className="min-h-screen py-10 sm:py-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-border">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
              <Users className="w-3.5 h-3.5" />
              <span>Official Community Directory</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-text-primary">
              Yuva Committee Members
            </h1>
            <p className="text-sm text-text-secondary max-w-2xl">
              Meet our active youth committee members, leaders, and office bearers serving the Bhatiya Parivar.
            </p>
          </div>

          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-sm transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Apply for Membership</span>
          </Link>
        </div>

        {/* Directory Client */}
        <MembersDirectoryClient initialMembers={members} designations={designations} />
      </div>
    </div>
  );
}

