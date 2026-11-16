'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Filter, Users, UserCheck, ChevronRight, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';
import { MemberProfile, Designation } from '@/types/yuva';

interface MembersDirectoryClientProps {
  initialMembers: MemberProfile[];
  designations: Designation[];
}

export default function MembersDirectoryClient({
  initialMembers,
  designations,
}: MembersDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDesignation, setSelectedDesignation] = useState('ALL');

  const filteredMembers = useMemo(() => {
    return initialMembers.filter((member) => {
      const matchSearch =
        member.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.member_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (member.bio && member.bio.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchDesignation =
        selectedDesignation === 'ALL' || member.designation_id === selectedDesignation;

      return matchSearch && matchDesignation;
    });
  }, [initialMembers, searchQuery, selectedDesignation]);

  return (
    <div className="space-y-8">
      {/* Search and Filters Bar */}
      <div className="p-4 sm:p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search members by name, member code (e.g. BP-YC-001)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-text-primary"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-text-muted shrink-0 hidden sm:block" />
            <select
              value={selectedDesignation}
              onChange={(e) => setSelectedDesignation(e.target.value)}
              className="w-full sm:w-56 px-3 py-2.5 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            >
              <option value="ALL">All Designations ({initialMembers.length})</option>
              {designations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between text-xs text-text-secondary pt-2 border-t border-border/60">
          <span>
            Showing <strong className="text-text-primary">{filteredMembers.length}</strong> of{' '}
            {initialMembers.length} verified members
          </span>
          {selectedDesignation !== 'ALL' && (
            <button
              onClick={() => setSelectedDesignation('ALL')}
              className="text-primary hover:underline font-semibold"
            >
              Reset filter
            </button>
          )}
        </div>
      </div>

      {/* Members Grid */}
      {filteredMembers.length === 0 ? (
        <div className="text-center py-16 p-8 rounded-3xl border border-dashed border-border bg-surface/50 space-y-3">
          <Users className="w-10 h-10 text-text-muted mx-auto" />
          <h3 className="text-base font-bold text-text-primary">No members match your search</h3>
          <p className="text-xs text-text-secondary max-w-sm mx-auto">
            Try adjusting your search keywords or clearing designation filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMembers.map((member) => (
            <div
              key={member.id}
              className="group rounded-3xl border border-border bg-surface overflow-hidden shadow-xs hover:shadow-xl hover:border-primary/40 transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-square w-full bg-surface-subtle overflow-hidden">
                <img
                  src={
                    member.profile_image ||
                    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={member.full_name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-surface/90 backdrop-blur-md text-text-primary border border-border shadow-xs">
                  {member.member_code}
                </div>
                <div className="absolute top-3 right-3 px-2 py-1 rounded-full text-[10px] font-bold bg-emerald-500/90 text-white shadow-xs flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Active</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-primary">
                    {member.designation?.name || 'Executive Member'}
                  </span>
                  <h3 className="text-base font-bold text-text-primary mt-0.5 line-clamp-1">
                    {member.full_name}
                  </h3>
                  <p className="text-xs text-text-secondary mt-1.5 line-clamp-2 leading-relaxed">
                    {member.bio || 'Active youth contributor dedicated to Bhatiya Parivar initiatives.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                  <span className="text-text-muted text-[11px]">Joined {member.joining_date.substring(0, 4)}</span>
                  <Link
                    href={`/members/${member.id}`}
                    className="font-bold text-primary hover:text-primary-hover inline-flex items-center gap-1"
                  >
                    <span>View Profile</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

