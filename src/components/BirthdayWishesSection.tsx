'use client';

import React, { useEffect, useState } from 'react';
import { Cake, Sparkles, CalendarDays, PartyPopper } from 'lucide-react';
import { BirthdayFeedResponse } from '@/types/birthday';
import { BlurFade } from './magicui/blur-fade';
import { MagicCard } from './magicui/magic-card';
import { BorderBeam } from './magicui/border-beam';

export default function BirthdayWishesSection() {
  const [feed, setFeed] = useState<BirthdayFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/birthdays')
      .then((r) => r.json())
      .then((d) => {
        if (active && d.success) setFeed(d);
      })
      .catch(() => {
        // Keep homepage resilient if birthday endpoint fails
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="py-14 border-t border-border bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-44 rounded-3xl border border-border bg-surface animate-pulse" />
        </div>
      </section>
    );
  }

  if (!feed || !feed.wishes_enabled) {
    return null;
  }

  const hasToday = feed.today.length > 0;
  const hasUpcoming = feed.upcoming.length > 0;

  return (
    <section
      aria-labelledby="birthday-wishes-heading"
      className="py-16 sm:py-20 border-t border-border bg-surface/60 relative overflow-hidden"
    >
      {/* Subtle decorative glow */}
      <div className="absolute -top-24 left-1/4 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute -bottom-24 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
              <Cake className="w-3.5 h-3.5" />
              <span>Parivar Celebrations • {feed.today_label}</span>
            </div>
            <h2
              id="birthday-wishes-heading"
              className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight"
            >
              Birthday Wishes
            </h2>
            <p className="text-sm text-text-secondary max-w-xl">
              Celebrating the special days of our Bhatiya Parivar members with warmth and blessings.
            </p>
          </div>
        </div>

        {/* Today's Birthdays */}
        {hasToday ? (
          <div
            className={`grid gap-6 ${
              feed.today.length === 1
                ? 'grid-cols-1 max-w-3xl'
                : feed.today.length === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {feed.today.map((person, idx) => (
              <BlurFade key={person.id} delay={0.06 * idx} inView>
                <article
                  className="relative p-6 sm:p-7 rounded-3xl border border-primary/30 bg-surface shadow-sm hover:shadow-xl transition-shadow duration-300 overflow-hidden"
                >
                  <BorderBeam size={120} duration={9} colorFrom="#ea580c" colorTo="#d97706" />
                {/* Subtle confetti accents (static under reduced motion) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-4 flex items-center gap-1.5 text-primary/30 motion-safe:animate-pulse"
                >
                  <Sparkles className="w-4 h-4 text-accent" />
                  <PartyPopper className="w-5 h-5 text-primary" />
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-primary/25 bg-primary/10 flex items-center justify-center overflow-hidden shrink-0">
                    {person.profile_photo ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={person.profile_photo}
                        alt={person.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xl sm:text-2xl font-black text-primary">
                        {person.full_name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary text-white text-[10px] font-bold uppercase tracking-wider">
                      Today • {person.birthday_label}
                    </span>
                    <h3 className="text-lg sm:text-xl font-black text-text-primary truncate">
                      {person.full_name}
                    </h3>
                    {person.celebrated_feb29_on_feb28 && (
                      <p className="text-[11px] font-medium text-accent">
                        Leap-year birthday celebrated on Feb 28
                      </p>
                    )}
                  </div>
                </div>

                <p className="mt-4 pt-4 border-t border-border text-xs sm:text-sm text-text-secondary leading-relaxed">
                  {feed.custom_message}
                </p>
              </article>
              </BlurFade>
            ))}
          </div>
        ) : (
          <div className="p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Cake className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-text-primary">
                  No birthdays today ({feed.today_label})
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  {hasUpcoming
                    ? `We have ${feed.upcoming.length} upcoming ${
                        feed.upcoming.length === 1 ? 'birthday' : 'birthdays'
                      } in the next 7 days.`
                    : 'No Parivar birthdays are scheduled in the next 7 days.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Upcoming Birthdays (Tomorrow + Next 7 Days) */}
        {hasUpcoming && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-secondary">
              <CalendarDays className="w-4 h-4 text-primary" />
              <span>Upcoming Birthdays (Next 7 Days)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {feed.upcoming.map((member) => (
                <MagicCard key={member.id} className="rounded-2xl">
                  <div className="p-4 flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl border border-border bg-surface-subtle flex items-center justify-center overflow-hidden shrink-0 font-bold text-primary text-sm">
                    {member.profile_photo ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={member.profile_photo}
                        alt={member.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      member.full_name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-text-primary truncate">
                      {member.full_name}
                    </p>
                    <p className="text-xs text-text-secondary flex items-center gap-1.5 mt-0.5">
                      <span className="font-semibold text-primary">
                        {member.is_tomorrow ? 'Tomorrow' : member.birthday_label}
                      </span>
                      {member.is_tomorrow && (
                        <span className="text-text-muted">({member.birthday_label})</span>
                      )}
                    </p>
                  </div>
                </div>
                </MagicCard>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
