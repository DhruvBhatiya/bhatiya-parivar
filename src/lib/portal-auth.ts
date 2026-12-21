import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/family-auth';

export const ADMIN_ROLES = ['SUPER_ADMIN', 'COMMITTEE_ADMIN', 'TREASURER', 'SECRETARY'] as const;

export type PortalRole = 'ADMIN' | 'YUVA_COMMITTEE_MEMBER' | 'FAMILY_MEMBER';

export interface FamilyMemberAccount {
  id: string;
  family_id: string;
  member_code: string;
  full_name: string;
  relationship_to_head: string;
  mobile: string | null;
  email: string | null;
  address: string | null;
  profile_photo: string | null;
  occupation: string | null;
  education: string | null;
  member_role: string;
  community_status: string;
  registration_status: 'PENDING' | 'APPROVED' | 'REJECTED';
  auth_user_id: string | null;
}

export interface YuvaCommitteeAccount {
  id: string;
  full_name: string;
  designation: string;
  mobile: string | null;
  email: string | null;
  joining_date: string;
  monthly_contribution: number;
  is_active: boolean;
  profile_photo: string | null;
  address: string | null;
  registration_status: 'PENDING' | 'APPROVED' | 'REJECTED';
  auth_user_id: string | null;
}

export function normalizeMobile(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(-10);
  }
  return digits;
}

export async function getUserRolesFromDb(userId: string): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];
  const adminClient = createAdminClient();
  const { data } = await adminClient
    .from('user_roles')
    .select('role')
    .eq('user_id', userId);
  return (data || []).map((r: { role: string }) => r.role);
}

export function hasAdminRole(roles: string[]): boolean {
  return roles.some((r) => (ADMIN_ROLES as readonly string[]).includes(r));
}

export async function requireFamilyMemberSession(): Promise<
  | {
      authorized: true;
      userId: string;
      member: FamilyMemberAccount;
    }
  | {
      authorized: false;
      reason: 'UNAUTHENTICATED' | 'WRONG_ROLE' | 'PENDING' | 'REJECTED' | 'NOT_FOUND';
      message: string;
    }
> {
  if (!isSupabaseConfigured()) {
    return {
      authorized: false,
      reason: 'UNAUTHENTICATED',
      message: 'Supabase is not configured.',
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      authorized: false,
      reason: 'UNAUTHENTICATED',
      message: 'Please log in through the Family Member Login.',
    };
  }

  if (!user.email_confirmed_at) {
    return {
      authorized: false,
      reason: 'UNAUTHENTICATED',
      message: 'Please verify your email address via OTP before accessing the Family Portal.',
    };
  }

  const roles = await getUserRolesFromDb(user.id);
  if (hasAdminRole(roles) && !roles.includes('FAMILY_MEMBER')) {
    return {
      authorized: false,
      reason: 'WRONG_ROLE',
      message: 'Administrator accounts must use the Admin Login.',
    };
  }
  if (roles.includes('YUVA_COMMITTEE_MEMBER') && !roles.includes('FAMILY_MEMBER')) {
    return {
      authorized: false,
      reason: 'WRONG_ROLE',
      message: 'Yuva Committee accounts must use the Yuva Committee Login.',
    };
  }

  const adminClient = createAdminClient();
  const { data: member } = await adminClient
    .from('family_members')
    .select('*')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (!member) {
    return {
      authorized: false,
      reason: 'NOT_FOUND',
      message: 'No Family Member profile is linked to this account.',
    };
  }

  const typed = member as FamilyMemberAccount;
  if (typed.registration_status === 'PENDING') {
    return {
      authorized: false,
      reason: 'PENDING',
      message: 'Your Family Member registration is pending Admin approval.',
    };
  }
  if (typed.registration_status === 'REJECTED') {
    return {
      authorized: false,
      reason: 'REJECTED',
      message: 'Your Family Member registration was not approved. Please contact the Admin.',
    };
  }

  return {
    authorized: true,
    userId: user.id,
    member: typed,
  };
}

export async function requireYuvaCommitteeSession(): Promise<
  | {
      authorized: true;
      userId: string;
      committeeMember: YuvaCommitteeAccount;
    }
  | {
      authorized: false;
      reason: 'UNAUTHENTICATED' | 'WRONG_ROLE' | 'PENDING' | 'REJECTED' | 'NOT_FOUND';
      message: string;
    }
> {
  if (!isSupabaseConfigured()) {
    return {
      authorized: false,
      reason: 'UNAUTHENTICATED',
      message: 'Supabase is not configured.',
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      authorized: false,
      reason: 'UNAUTHENTICATED',
      message: 'Please log in through the Yuva Committee Login.',
    };
  }

  if (!user.email_confirmed_at) {
    return {
      authorized: false,
      reason: 'UNAUTHENTICATED',
      message: 'Please verify your email address via OTP before accessing the Yuva Committee Portal.',
    };
  }

  const roles = await getUserRolesFromDb(user.id);
  if (hasAdminRole(roles) && !roles.includes('YUVA_COMMITTEE_MEMBER')) {
    return {
      authorized: false,
      reason: 'WRONG_ROLE',
      message: 'Administrator accounts must use the Admin Login.',
    };
  }
  if (roles.includes('FAMILY_MEMBER') && !roles.includes('YUVA_COMMITTEE_MEMBER')) {
    return {
      authorized: false,
      reason: 'WRONG_ROLE',
      message: 'Family Member accounts must use the Family Member Login.',
    };
  }

  const adminClient = createAdminClient();
  const { data: committeeMember } = await adminClient
    .from('yuva_committee_members')
    .select('*')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (!committeeMember) {
    return {
      authorized: false,
      reason: 'NOT_FOUND',
      message: 'No Yuva Committee Member profile is linked to this account.',
    };
  }

  const typed = committeeMember as YuvaCommitteeAccount;
  if (typed.registration_status === 'PENDING') {
    return {
      authorized: false,
      reason: 'PENDING',
      message: 'Your Yuva Committee registration is pending Admin approval.',
    };
  }
  if (typed.registration_status === 'REJECTED') {
    return {
      authorized: false,
      reason: 'REJECTED',
      message: 'Your Yuva Committee registration was rejected. Please contact the Admin.',
    };
  }

  return {
    authorized: true,
    userId: user.id,
    committeeMember: typed,
  };
}
