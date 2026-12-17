'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import CommunityStatsSection from '@/components/home/CommunityStatsSection';
import LeadershipSection from '@/components/home/LeadershipSection';
import UpcomingEventsSection from '@/components/home/UpcomingEventsSection';
import CommunityHighlightsSection from '@/components/home/CommunityHighlightsSection';
import BirthdayWishesSection from '@/components/BirthdayWishesSection';
import RegistrationCtaSection from '@/components/home/RegistrationCtaSection';
import ContactSection from '@/components/ContactSection';
import { Marquee } from '@/components/magicui/marquee';
import { EventItem } from '@/types';
import { PublicFamilySummary } from '@/types/family';
import { PublicYuvaCommitteeMember } from '@/lib/yuva-committee-db';

interface HomePageClientProps {
  committeeMembers: PublicYuvaCommitteeMember[];
}

export default function HomePageClient({ committeeMembers }: HomePageClientProps) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [families, setFamilies] = useState<PublicFamilySummary[]>([]);
  const [familiesEnabled, setFamiliesEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [eventsRes, familiesRes] = await Promise.allSettled([
          fetch('/api/events').then((r) => r.json()),
          fetch('/api/families').then((r) => r.json()),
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
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* Cultural Highlights Marquee Strip */}
      <div className="border-y border-border/80 bg-surface/70 backdrop-blur-xs py-3 overflow-hidden">
        <Marquee pauseOnHover className="[--duration:35s]">
          {[
            'Annual Sneh Milan & Sammelan',
            'Navratri Devotional Garba',
            'Yuva Committee Leadership',
            'Scholar Felicitation & Awards',
            'Bhatiya Premier League',
            'Family Directory & Heritage',
            'Google Drive Photo Archives',
            'Diwali Milan Celebrations',
          ].map((tag) => (
            <div
              key={tag}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border/80 bg-background/80 text-xs font-semibold text-text-secondary shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>{tag}</span>
            </div>
          ))}
        </Marquee>
      </div>

      {/* 2. About Bhatiya Parivar */}
      <AboutSection />

      {/* 3. Community Statistics (Live Data Only) */}
      <CommunityStatsSection
        totalMembers={totalMembersCount}
        totalFamilies={families.length}
        totalEvents={events.length}
        yuvaMembersCount={committeeMembers.length}
        loading={loading}
      />

      {/* 4. Real Yuva Committee Members (Sorted by Designation Hierarchy) */}
      <LeadershipSection committeeMembers={committeeMembers} />

      {/* 5. Upcoming & Recent Events */}
      <UpcomingEventsSection events={events} loading={loading} />

      {/* 6. Community Members & Family Highlights */}
      <CommunityHighlightsSection
        families={families}
        committeeMembers={committeeMembers}
        familiesEnabled={familiesEnabled}
        loading={loading}
      />

      {/* Birthday Wishes Section */}
      <BirthdayWishesSection />

      {/* 7. Family Registration CTA */}
      <RegistrationCtaSection />

      {/* 8. Contact Section */}
      <ContactSection />
    </div>
  );
}
