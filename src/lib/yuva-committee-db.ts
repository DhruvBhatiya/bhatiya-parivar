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
 * Public-safe list of active Yuva Committee members from Supabase.
 * Strictly omits private mobile and email fields, and excludes dummy seed records.
 */
export async function listPublicYuvaCommitteeMembers(): Promise<PublicYuvaCommitteeMember[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('yuva_committee_members')
    .select('id, full_name, designation, joining_date')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) return [];

  return (data || []) as PublicYuvaCommitteeMember[];
}

export async function listYuvaCommitteeMembers(): Promise<YuvaCommitteeMember[]> {
  const supabase = ensureSupabase();
  const { data, error } = await supabase
    .from('yuva_committee_members')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);

  return ((data || []) as Array<YuvaCommitteeMember & { monthly_contribution: string | number }>).map(
    (row) => ({
      ...row,
      monthly_contribution: Number(row.monthly_contribution ?? 50),
    })
  );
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
