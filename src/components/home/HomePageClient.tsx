'use client';

import React, { useEffect, useState } from 'react';
import HeroSection from '@/components/HeroSection';
import NoticeBoardSection from '@/components/home/NoticeBoardSection';
import CommunityStatsSection from '@/components/home/CommunityStatsSection';
import LatestUpdatesSection from '@/components/home/LatestUpdatesSection';
import UpcomingEventsSection from '@/components/home/UpcomingEventsSection';
import LeadershipSection from '@/components/home/LeadershipSection';
import CommunityHighlightsSection from '@/components/home/CommunityHighlightsSection';
import LatestJobsSection from '@/components/home/LatestJobsSection';
import RegistrationCtaSection from '@/components/home/RegistrationCtaSection';
import ContactSection from '@/components/ContactSection';
import PageSection from '@/components/layout/PageSection';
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
    <div className="w-full">
      {/* 1. Breadcrumb, Welcome Heading, Intro & Hero Banner */}
      <PageSection index={0}>
        <HeroSection />
      </PageSection>

      {/* 2. Community Announcement & Notice Board */}
      <PageSection index={1}>
        <NoticeBoardSection />
      </PageSection>

      {/* 3. Community Statistics (Live Data Only) */}
      <PageSection index={2}>
        <CommunityStatsSection
          totalMembers={totalMembersCount}
          totalFamilies={families.length}
          totalEvents={events.length}
          yuvaMembersCount={committeeMembers.length}
          loading={loading}
        />
      </PageSection>

      {/* 4. Latest Community Updates */}
      <PageSection index={3}>
        <LatestUpdatesSection events={events} loading={loading} />
      </PageSection>

      {/* 5. Upcoming & Recent Events */}
      <PageSection index={4}>
        <UpcomingEventsSection events={events} loading={loading} />
      </PageSection>

      {/* 6. Yuva Committee Highlights */}
      <PageSection index={5}>
        <LeadershipSection committeeMembers={committeeMembers} />
      </PageSection>

      {/* 7. Family & Community Highlights */}
      <PageSection index={6}>
        <CommunityHighlightsSection
          families={families}
          committeeMembers={committeeMembers}
          familiesEnabled={familiesEnabled}
          loading={loading}
        />
      </PageSection>

      {/* 8. Latest Job Opportunities */}
      <PageSection index={7}>
        <LatestJobsSection jobs={jobs} loading={loading} />
      </PageSection>

      {/* 9. Community Call-to-Action */}
      <PageSection index={8}>
        <RegistrationCtaSection />
      </PageSection>

      {/* 10. Contact */}
      <PageSection index={9} noBorder>
        <ContactSection />
      </PageSection>
    </div>
  );
}
