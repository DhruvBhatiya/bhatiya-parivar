'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Users, Search, MapPin, Lock, Crown } from 'lucide-react';
import { PublicFamilySummary } from '@/types/family';
import { BlurFade } from '@/components/magicui/blur-fade';
import { MagicCard } from '@/components/magicui/magic-card';
import { DotPattern } from '@/components/magicui/dot-pattern';
import PageSection from '@/components/layout/PageSection';

export default function PublicFamiliesDirectoryPage() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [showCityFilter, setShowCityFilter] = useState(true);
  const [showMemberCount, setShowMemberCount] = useState(true);
  const [families, setFamilies] = useState<PublicFamilySummary[]>([]);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('ALL');

  useEffect(() => {
    fetch('/api/families')
      .then((r) => r.json())
      .then((d) => {
        setEnabled(Boolean(d.enabled));
        if (d.settings) {
          setShowCityFilter(Boolean(d.settings.show_city_filter));
          setShowMemberCount(Boolean(d.settings.show_member_count));
        }
        if (Array.isArray(d.families)) setFamilies(d.families);
      })
      .catch(() => setEnabled(false));
  }, []);

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const f of families) {
      if (f.city) set.add(f.city);
    }
    return Array.from(set).sort();
  }, [families]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return families.filter((f) => {
      const matchSearch =
        !q ||
        f.family_name.toLowerCase().includes(q) ||
        f.family_head_name.toLowerCase().includes(q) ||
        f.city.toLowerCase().includes(q);
      const matchCity = city === 'ALL' || f.city.toLowerCase() === city.toLowerCase();
      return matchSearch && matchCity;
    });
  }, [families, search, city]);

  return (
    <div className="relative w-full overflow-hidden">
      <PageSection index={0} className="relative">
      <DotPattern className="opacity-20 [mask-image:radial-gradient(600px_circle_at_top,white,transparent)]" />
      <BlurFade inView>
      <div className="text-center max-w-2xl mx-auto space-y-2 relative z-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
          <Users className="w-3.5 h-3.5" />
          Bhatiya Parivar Directory
        </span>
        <h1 id="directory-header" data-toc="Family Directory" className="scroll-mt-20 text-3xl sm:text-4xl font-black text-[#142B4A]">
          Community Family Directory
        </h1>
        <p className="text-sm text-text-secondary">
          Connecting Bhatiya Parivar households across cities while respecting family privacy.
        </p>
      </div>
      </BlurFade>
      </PageSection>

      <PageSection index={1} noBorder>

      {enabled === null ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 rounded-3xl border border-border bg-surface animate-pulse" />
          ))}
        </div>
      ) : !enabled ? (
        <div className="max-w-lg mx-auto p-10 rounded-3xl border border-border bg-surface text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-text-primary">Directory is Currently Private</h2>
          <p className="text-xs text-text-secondary leading-relaxed">
            Public family directory access is managed by Bhatiya Parivar administrators to protect
            member privacy. Authorized administrators can enable it from Admin Studio.
          </p>
        </div>
      ) : (
        <>
          <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by family name, head, or city..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            {showCityFilter && (
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Filter by city"
                className="sm:w-52 px-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              >
                <option value="ALL">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 rounded-3xl border border-dashed border-border bg-surface text-center text-sm text-text-secondary">
              No families match your search criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((fam, idx) => (
                <BlurFade key={fam.id} delay={0.03 * (idx % 9)} inView>
                <MagicCard
                  className="p-6 space-y-4 h-full"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-14 h-14 rounded-2xl border border-border bg-surface-subtle flex items-center justify-center shrink-0">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono font-bold text-primary">
                        {fam.family_code}
                      </span>
                      <h3 className="text-base font-bold text-text-primary truncate">
                        {fam.family_name}
                      </h3>
                      <p className="text-xs text-text-secondary flex items-center gap-1 mt-0.5">
                        <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="truncate">{fam.family_head_name}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-text-muted" />
                      {fam.city}, {fam.state}
                    </span>
                    {showMemberCount && (
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle border border-border font-bold text-text-primary">
                        {fam.member_count} {fam.member_count === 1 ? 'Member' : 'Members'}
                      </span>
                    )}
                  </div>
                </MagicCard>
                </BlurFade>
              ))}
            </div>
          )}
        </>
      )}
      </PageSection>
    </div>
  );
}
