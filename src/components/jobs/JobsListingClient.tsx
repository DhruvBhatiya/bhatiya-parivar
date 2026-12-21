'use client';

import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Clock,
  Filter,
  Landmark,
  Building2,
  Search,
  RefreshCw,
  AlertCircle,
  X,
} from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { DotPattern } from '@/components/magicui/dot-pattern';
import JobCard, { isClosingSoon } from '@/components/jobs/JobCard';
import { JobCategory, JobListing } from '@/types/jobs';
import PageSection from '@/components/layout/PageSection';

interface JobsListingClientProps {
  initialJobs: JobListing[];
  lastSyncedAt: string | null;
}

const PAGE_SIZE = 9;

export default function JobsListingClient({
  initialJobs,
  lastSyncedAt,
}: JobsListingClientProps) {
  const [jobs, setJobs] = useState<JobListing[]>(initialJobs);
  const [syncedAt, setSyncedAt] = useState<string | null>(lastSyncedAt);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters
  const [categoryTab, setCategoryTab] = useState<'all' | JobCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('ALL');
  const [qualificationFilter, setQualificationFilter] = useState('ALL');
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState('ALL');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const handleRefresh = async () => {
    setRefreshing(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/jobs', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Unable to refresh job listings right now.');
        return;
      }
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
      setSyncedAt(data.lastSyncedAt || null);
    } catch {
      setErrorMsg('Network error while refreshing job listings.');
    } finally {
      setRefreshing(false);
    }
  };

  const locations = useMemo(() => {
    const set = new Set<string>();
    for (const j of jobs) {
      if (j.location) set.add(j.location.trim());
    }
    return Array.from(set).sort();
  }, [jobs]);

  const qualifications = useMemo(() => {
    const set = new Set<string>();
    for (const j of jobs) {
      if (j.qualification) set.add(j.qualification.trim());
    }
    return Array.from(set).sort();
  }, [jobs]);

  const employmentTypes = useMemo(() => {
    const set = new Set<string>();
    for (const j of jobs) {
      if (j.employment_type) set.add(j.employment_type);
    }
    return Array.from(set).sort();
  }, [jobs]);

  const counts = useMemo(() => {
    const active = jobs.filter((j) => j.status === 'published');
    return {
      all: active.length,
      government: active.filter((j) => j.category === 'government').length,
      private: active.filter((j) => j.category === 'private').length,
    };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (categoryTab !== 'all' && job.category !== categoryTab) return false;
      if (locationFilter !== 'ALL' && job.location.toLowerCase() !== locationFilter.toLowerCase()) {
        return false;
      }
      if (
        qualificationFilter !== 'ALL' &&
        (job.qualification || '').toLowerCase() !== qualificationFilter.toLowerCase()
      ) {
        return false;
      }
      if (employmentTypeFilter !== 'ALL' && job.employment_type !== employmentTypeFilter) {
        return false;
      }
      if (q) {
        const haystack = [
          job.title,
          job.department_name,
          job.company_name,
          job.location,
          job.qualification,
          ...(job.required_skills || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, categoryTab, searchQuery, locationFilter, qualificationFilter, employmentTypeFilter]);

  const closingSoonJobs = useMemo(
    () =>
      filteredJobs
        .filter((j) => j.status === 'published' && isClosingSoon(j.application_deadline))
        .slice(0, 3),
    [filteredJobs]
  );

  const paginatedJobs = useMemo(
    () => filteredJobs.slice(0, visibleCount),
    [filteredJobs, visibleCount]
  );

  const hasActiveFilters =
    categoryTab !== 'all' ||
    searchQuery.trim() !== '' ||
    locationFilter !== 'ALL' ||
    qualificationFilter !== 'ALL' ||
    employmentTypeFilter !== 'ALL';

  const clearFilters = () => {
    setCategoryTab('all');
    setSearchQuery('');
    setLocationFilter('ALL');
    setQualificationFilter('ALL');
    setEmploymentTypeFilter('ALL');
    setVisibleCount(PAGE_SIZE);
  };

  const formattedSyncTime = syncedAt
    ? new Date(syncedAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="relative w-full overflow-hidden">
      <PageSection index={0} className="relative space-y-8">
      <DotPattern className="opacity-20 [mask-image:radial-gradient(650px_circle_at_top,white,transparent)]" />

      {/* Header Section */}
      <BlurFade inView>
        <div className="relative z-10 text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#142B4A]/10 dark:bg-[#D4A84F]/15 text-[#142B4A] dark:text-[#D4A84F] text-xs font-bold uppercase tracking-wider">
            <Briefcase className="w-3.5 h-3.5 text-[#D4A84F]" />
            <span>Bhatiya Parivar Career Portal</span>
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#142B4A] dark:text-white">
            Career &amp; Job Opportunities
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-text-secondary max-w-2xl mx-auto">
            Discover government and private-sector job opportunities.
          </p>

          {/* Last Updated Timestamp */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-[#64748B] dark:text-text-secondary">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF8F2] dark:bg-surface border border-[#E8EDF3] dark:border-border">
              <Clock className="w-3.5 h-3.5 text-[#D4A84F]" />
              <span>
                Last Updated:{' '}
                <strong className="text-[#142B4A] dark:text-white">
                  {formattedSyncTime || 'Awaiting first government sync'}
                </strong>
              </span>
            </span>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-surface hover:bg-[#FAF8F2] text-[#142B4A] dark:text-white font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#D4A84F] ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </BlurFade>

      {/* Error Banner */}
      {errorMsg && (
        <div className="relative z-10 p-4 rounded-2xl border border-rose-300 bg-rose-50 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Category Tabs + Search & Filter Bar */}
      <section className="relative z-10 rounded-3xl border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-5 sm:p-6 shadow-sm space-y-5">
        {/* 3 Main Category Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EDF3] dark:border-border pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all' as const, label: 'All Jobs', count: counts.all, icon: Briefcase },
              {
                id: 'government' as const,
                label: 'Government Jobs',
                count: counts.government,
                icon: Landmark,
              },
              {
                id: 'private' as const,
                label: 'Private Jobs',
                count: counts.private,
                icon: Building2,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = categoryTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCategoryTab(tab.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#142B4A] text-white shadow-sm'
                      : 'bg-[#FAF8F2] dark:bg-surface text-[#142B4A] dark:text-text-secondary hover:bg-[#E8EDF3] dark:hover:bg-surface-hover'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#D4A84F]' : 'text-[#64748B]'}`} />
                  <span>{tab.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                      active ? 'bg-[#D4A84F] text-[#142B4A]' : 'bg-white dark:bg-card text-[#142B4A] dark:text-white'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[#C44545] hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Search & Filters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search title, department, company or location..."
              aria-label="Search jobs"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-xs sm:text-sm text-[#142B4A] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#142B4A]/30"
            />
          </div>

          <select
            value={locationFilter}
            onChange={(e) => {
              setLocationFilter(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by location"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-xs sm:text-sm text-[#142B4A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#142B4A]/30 cursor-pointer"
          >
            <option value="ALL">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={qualificationFilter}
            onChange={(e) => {
              setQualificationFilter(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by education qualification"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-xs sm:text-sm text-[#142B4A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#142B4A]/30 cursor-pointer"
          >
            <option value="ALL">All Qualifications</option>
            {qualifications.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>

          <select
            value={employmentTypeFilter}
            onChange={(e) => {
              setEmploymentTypeFilter(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by employment type"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-xs sm:text-sm text-[#142B4A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#142B4A]/30 cursor-pointer"
          >
            <option value="ALL">All Employment Types</option>
            {employmentTypes.map((et) => (
              <option key={et} value={et}>
                {et}
              </option>
            ))}
          </select>
        </div>
      </section>
      </PageSection>

      {/* Closing Soon Section */}
      {closingSoonJobs.length > 0 && (
        <PageSection index={1}>
        <section className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-black text-[#142B4A] dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <span>Closing Soon (Next 7 Days)</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {closingSoonJobs.map((job) => (
              <JobCard key={`closing-${job.id}`} job={job} />
            ))}
          </div>
        </section>
        </PageSection>
      )}

      {/* Latest Jobs Section */}
      <PageSection index={closingSoonJobs.length > 0 ? 2 : 1} noBorder>
      <section className="relative z-10 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-black text-[#142B4A] dark:text-white flex items-center gap-2">
            <Filter className="w-5 h-5 text-[#D4A84F]" />
            <span>
              {categoryTab === 'government'
                ? 'Latest Government Jobs'
                : categoryTab === 'private'
                  ? 'Latest Private-Sector Jobs'
                  : 'Latest Job Opportunities'}
            </span>
            <span className="text-xs font-bold text-[#64748B] ml-1">
              ({filteredJobs.length})
            </span>
          </h2>
        </div>

        {paginatedJobs.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#CBD5E1] dark:border-border bg-[#FAF8F2] dark:bg-card p-10 sm:p-14 text-center space-y-3">
            <Briefcase className="w-10 h-10 text-[#D4A84F] mx-auto" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#142B4A] dark:text-white">
              {jobs.length === 0
                ? 'No job opportunities published yet'
                : 'No jobs match your selected filters'}
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-text-secondary max-w-md mx-auto">
              {jobs.length === 0
                ? 'Government notifications from OJAS Gujarat & Maru Gujarat and private-sector vacancies will appear here once published by the Admin.'
                : 'Try clearing your search query or adjusting the location, qualification, or employment type filters.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#142B4A] text-white hover:bg-[#1D3B61] cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>

            {visibleCount < filteredJobs.length && (
              <div className="pt-4 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs sm:text-sm font-bold bg-[#142B4A] hover:bg-[#1D3B61] text-white shadow-sm transition-colors cursor-pointer"
                >
                  <span>
                    Load More Jobs ({filteredJobs.length - visibleCount} remaining)
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </section>
      </PageSection>
    </div>
  );
}
