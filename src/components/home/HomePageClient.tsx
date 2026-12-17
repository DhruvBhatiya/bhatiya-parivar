'use client';

import React, { useEffect, useState } from 'react';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import CommunityStatsSection from '@/components/home/CommunityStatsSection';
import LatestUpdatesSection from '@/components/home/LatestUpdatesSection';
import UpcomingEventsSection from '@/components/home/UpcomingEventsSection';
import LeadershipSection from '@/components/home/LeadershipSection';
import CommunityHighlightsSection from '@/components/home/CommunityHighlightsSection';
import LatestJobsSection from '@/components/home/LatestJobsSection';
import BirthdayWishesSection from '@/components/BirthdayWishesSection';
import RegistrationCtaSection from '@/components/home/RegistrationCtaSection';
import ContactSection from '@/components/ContactSection';
import { EventItem } from '@/types';
import { PublicFamilySummary } from '@/types/family';
import { JobListing } from '@/types/jobs';
import { PublicYuvaCommitteeMember } from '@/lib/yuva-committee-db';

interface HomePageClientProps {
  committeeMembers: PublicYuvaCommitteeMember[];
}

export default function HomePageClient({ committeeMembers }: HomePageClientProps) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [families, setFamilies] = useState<PublicFamilySummary[]>([]);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [familiesEnabled, setFamiliesEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [eventsRes, familiesRes, jobsRes] = await Promise.allSettled([
          fetch('/api/events').then((r) => r.json()),
          fetch('/api/families').then((r) => r.json()),
          fetch('/api/jobs?category=all').then((r) => r.json()),
        ]);

        if (eventsRes.status === 'fulfilled' && eventsRes.value?.events) {
          setEvents(eventsRes.value.events);
        }
        if (familiesRes.status === 'fulfilled' && familiesRes.value) {
          setFamiliesEnabled(Boolean(familiesRes.value.enabled));
          if (Array.isArray(familiesRes.value.families)) {
            setFamilies(familiesRes.value.families);
          }
        }
        if (jobsRes.status === 'fulfilled' && Array.isArray(jobsRes.value?.jobs)) {
          setJobs(jobsRes.value.jobs);
        }
      } catch (err) {
        console.error('Error loading initial homepage data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalFamilyMembers = families.reduce((sum, f) => sum + (f.member_count || 0), 0);
  const totalMembersCount = Math.max(totalFamilyMembers, committeeMembers.length);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-12">
      {/* 1–4. Breadcrumb, Welcome Heading, Intro & Hero Banner */}
      <HeroSection />

      {/* 5. Community Statistics (Live Data Only) */}
      <CommunityStatsSection
        totalMembers={totalMembersCount}
        totalFamilies={families.length}
        totalEvents={events.length}
        yuvaMembersCount={committeeMembers.length}
        loading={loading}
      />

      {/* 6. Latest Community Updates */}
      <LatestUpdatesSection events={events} loading={loading} />

      {/* 7. Upcoming & Recent Events */}
      <UpcomingEventsSection events={events} loading={loading} />

      {/* 8. Yuva Committee Highlights */}
      <LeadershipSection committeeMembers={committeeMembers} />

      {/* 9. Family & Community Highlights */}
      <CommunityHighlightsSection
        families={families}
        committeeMembers={committeeMembers}
        familiesEnabled={familiesEnabled}
        loading={loading}
      />

      {/* 10. Latest Job Opportunities */}
      <LatestJobsSection jobs={jobs} loading={loading} />

      {/* 11. Announcements & Birthday Wishes */}
      <div id="announcements" className="scroll-mt-20">
        <BirthdayWishesSection />
      </div>

      {/* About Bhatiya Parivar */}
      <AboutSection />

      {/* 12. Community Call-to-Action & Contact */}
      <RegistrationCtaSection />
      <ContactSection />
    </div>
  );
}
