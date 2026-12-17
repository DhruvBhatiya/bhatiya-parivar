import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ShieldCheck,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Award,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { getMemberById } from '@/lib/yuva-db';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { DotPattern } from '@/components/magicui/dot-pattern';

interface MemberPageProps {
  params: Promise<{ id: string }>;
}

export const instant = false;

export async function generateMetadata({ params }: MemberPageProps): Promise<Metadata> {
  const { id } = await params;
  const member = await getMemberById(id);

  if (!member || (!member.is_public && member.membership_status !== 'ACTIVE')) {
    return {
      title: 'Member Profile | Bhatiya Parivar',
    };
  }

  return {
    title: `${member.full_name} - ${member.designation?.name || 'Yuva Committee Member'} | Bhatiya Parivar`,
    description: member.bio || `Profile of ${member.full_name}, active youth leader in Bhatiya Parivar.`,
  };
}

export default async function MemberDetailPage({ params }: MemberPageProps) {
  const { id } = await params;
  const member = await getMemberById(id);

  if (!member || (member.membership_status !== 'ACTIVE' && !member.is_public)) {
    notFound();
  }

  return (
    <div className="min-h-screen py-10 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Link */}
        <Link
          href="/members"
          className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Members Directory</span>
        </Link>

        {/* Profile Card */}
        <BlurFade inView>
          <div className="relative rounded-3xl border border-border/80 bg-surface overflow-hidden shadow-sm">
            <BorderBeam size={160} duration={12} colorFrom="#ea580c" colorTo="#d97706" />
            {/* Cover Header Banner */}
            <div className="h-40 sm:h-48 bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 relative overflow-hidden">
              <DotPattern className="opacity-20 text-white [mask-image:radial-gradient(400px_circle_at_left,white,transparent)]" />
              <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-white border border-white/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                <span>Verified Committee Member</span>
              </div>
            </div>

          <div className="px-6 sm:px-10 pb-10 space-y-8">
            {/* Avatar & Key Header Info */}
            <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20">
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-3xl overflow-hidden border-4 border-surface shadow-xl bg-surface-subtle">
                <img
                  src={
                    member.profile_image ||
                    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={member.full_name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-surface-subtle border border-border text-text-primary">
                  ID: <span className="font-mono text-primary font-bold">{member.member_code}</span>
                </span>
                <span className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  Status: Active
                </span>
              </div>
            </div>

            {/* Name & Designation */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                {member.designation?.name || 'Executive Committee Member'}
              </span>
              <h1 className="text-2xl sm:text-4xl font-black text-text-primary">
                {member.full_name}
              </h1>
              <p className="text-xs text-text-muted flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Serving Yuva Committee since {member.joining_date}</span>
              </p>
            </div>

            {/* Biography */}
            <div className="space-y-3 pt-4 border-t border-border">
              <h2 className="text-sm font-bold uppercase tracking-wide text-text-secondary">
                About & Role
              </h2>
              <p className="text-sm text-text-secondary leading-relaxed bg-surface-subtle/50 p-5 rounded-2xl border border-border/60">
                {member.bio ||
                  'Active youth committee leader contributing to Bhatiya Parivar social gatherings, sports events, cultural programs, and community growth.'}
              </p>
            </div>

            {/* Designation Duties */}
            {member.designation?.description && (
              <div className="p-5 rounded-2xl border border-primary/20 bg-primary/5 space-y-2">
                <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase">
                  <Award className="w-4 h-4" />
                  <span>Role Scope: {member.designation.name}</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {member.designation.description}
                </p>
              </div>
            )}

            {/* Public Contact Details (Only when explicitly allowed by member) */}
            {member.show_contact_public ? (
              <div className="space-y-3 pt-4 border-t border-border">
                <h2 className="text-sm font-bold uppercase tracking-wide text-text-secondary">
                  Contact Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-text-secondary">
                  {member.mobile && (
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-subtle border border-border">
                      <Phone className="w-4 h-4 text-primary" />
                      <span>{member.mobile}</span>
                    </div>
                  )}
                  {member.email && (
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-subtle border border-border">
                      <Mail className="w-4 h-4 text-primary" />
                      <span>{member.email}</span>
                    </div>
                  )}
                  {member.address && (
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-subtle border border-border sm:col-span-2">
                      <MapPin className="w-4 h-4 text-primary shrink-0" />
                      <span>{member.address}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-surface-subtle border border-border text-xs text-text-muted flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  Private contact information is hidden in compliance with Bhatiya Parivar privacy standards.
                </span>
              </div>
            )}
          </div>
          </div>
        </BlurFade>
      </div>
    </div>
  );
}

