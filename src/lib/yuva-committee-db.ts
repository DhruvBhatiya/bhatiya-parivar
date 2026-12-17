import { createAdminClient } from './supabase/admin';
import { isSupabaseConfigured } from './family-auth';
import {
  YuvaCommitteeMember,
  YuvaCommitteeMemberInput,
} from '@/types/yuva-committee';

function ensureSupabase() {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.'
    );
  }
  return createAdminClient();
}

export interface PublicYuvaCommitteeMember {
  id: string;
  full_name: string;
  designation: string;
  joining_date: string;
}

/**
 * Configurable designation hierarchy for Yuva Committee members.
 * Lower number = higher rank. Unknown designations fall back to 999.
 */
export const DESIGNATION_PRIORITY: Record<string, number> = {
  president: 1,
  'vice president': 2,
  'general secretary': 3,
  secretary: 4,
  treasurer: 5,
  'joint secretary': 6,
  'committee head': 7,
  'committee member': 8,
  member: 9,
};

export function getDesignationPriority(designation: string | null | undefined): number {
  const normalized = (designation || '').trim().toLowerCase();
  return DESIGNATION_PRIORITY[normalized] ?? 999;
}

export function sortCommitteeMembersByHierarchy<
  T extends { full_name: string; designation: string }
>(members: T[]): T[] {
  return [...members].sort((a, b) => {
    const rankA = getDesignationPriority(a.designation);
    const rankB = getDesignationPriority(b.designation);
    if (rankA !== rankB) return rankA - rankB;
    return (a.full_name || '').localeCompare(b.full_name || '', undefined, {
      sensitivity: 'base',
    });
  });
}

function isDummyCommitteeRecord(fullName: string | null | undefined): boolean {
  const normalized = (fullName || '').trim().toLowerCase();
  return normalized === 'dummy member 1' || normalized === 'dummy member 2';
}

/**
 * Public-safe list of active Yuva Committee members from Supabase.
 * Strictly omits private mobile and email fields, excludes dummy records,
 * and sorts by descending designation hierarchy then alphabetically.
 */
export async function listPublicYuvaCommitteeMembers(): Promise<PublicYuvaCommitteeMember[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('yuva_committee_members')
    .select('id, full_name, designation, joining_date')
    .eq('is_active', true);

  if (error) return [];

  const genuine = ((data || []) as PublicYuvaCommitteeMember[]).filter(
    (m) => !isDummyCommitteeRecord(m.full_name)
  );
  return sortCommitteeMembersByHierarchy(genuine);
}

export async function listYuvaCommitteeMembers(): Promise<YuvaCommitteeMember[]> {
  const supabase = ensureSupabase();
  const { data, error } = await supabase
    .from('yuva_committee_members')
    .select('*');

  if (error) throw new Error(error.message);

  const mapped = ((data || []) as Array<YuvaCommitteeMember & { monthly_contribution: string | number }>).map(
    (row) => ({
      ...row,
      monthly_contribution: Number(row.monthly_contribution ?? 50),
    })
  );
  return sortCommitteeMembersByHierarchy(mapped);
}

export async function createYuvaCommitteeMember(
  input: YuvaCommitteeMemberInput
): Promise<YuvaCommitteeMember> {
  const supabase = ensureSupabase();
  const payload = {
    full_name: input.full_name.trim(),
    designation: (input.designation || 'Member').trim(),
    mobile: input.mobile?.trim() || null,
    email: input.email?.trim() || null,
    joining_date: input.joining_date || new Date().toISOString().split('T')[0],
    monthly_contribution:
      typeof input.monthly_contribution === 'number' && !isNaN(input.monthly_contribution)
        ? input.monthly_contribution
        : 50.0,
    is_active: input.is_active ?? true,
  };

  const { data, error } = await supabase
    .from('yuva_committee_members')
    .insert(payload)
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  return {
    ...(data as YuvaCommitteeMember),
    monthly_contribution: Number(data.monthly_contribution ?? 50),
  };
}

export async function updateYuvaCommitteeMember(
  id: string,
  updates: Partial<YuvaCommitteeMemberInput>
): Promise<YuvaCommitteeMember> {
  const supabase = ensureSupabase();
  const payload: Record<string, unknown> = {};

  if (updates.full_name !== undefined) payload.full_name = updates.full_name.trim();
  if (updates.designation !== undefined) payload.designation = updates.designation.trim() || 'Member';
  if (updates.mobile !== undefined) payload.mobile = updates.mobile?.trim() || null;
  if (updates.email !== undefined) payload.email = updates.email?.trim() || null;
  if (updates.joining_date !== undefined) payload.joining_date = updates.joining_date;
  if (updates.monthly_contribution !== undefined) {
    payload.monthly_contribution = Number(updates.monthly_contribution);
  }
  if (updates.is_active !== undefined) payload.is_active = updates.is_active;

  const { data, error } = await supabase
    .from('yuva_committee_members')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  return {
    ...(data as YuvaCommitteeMember),
    monthly_contribution: Number(data.monthly_contribution ?? 50),
  };
}
