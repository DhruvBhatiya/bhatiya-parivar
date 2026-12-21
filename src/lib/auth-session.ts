import { getAdminSessionPayload } from './auth';
import { isSupabaseConfigured } from './family-auth';
import { createServerSupabaseClient } from './supabase/server';
import { createAdminClient } from './supabase/admin';
import { getUserRolesFromDb, hasAdminRole } from './portal-auth';

export type AppAuthRole = 'admin' | 'family_member' | 'committee_member';

export interface AuthenticatedSession {
  authenticated: boolean;
  role: AppAuthRole | null;
  userId: string | null;
  displayName: string | null;
  email: string | null;
  dashboardHref: string | null;
  registrationStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | null;
}

const UNAUTHENTICATED_SESSION: AuthenticatedSession = {
  authenticated: false,
  role: null,
  userId: null,
  displayName: null,
  email: null,
  dashboardHref: null,
  registrationStatus: null,
};

export async function getAuthenticatedSession(): Promise<AuthenticatedSession> {
  // 1. Check signed Admin session cookie
  const adminCookie = await getAdminSessionPayload();
  if (adminCookie) {
    return {
      authenticated: true,
      role: 'admin',
      userId: adminCookie.sub,
      displayName: 'Administrator',
      email: adminCookie.sub.includes('@') ? adminCookie.sub : null,
      dashboardHref: '/admin/dashboard',
      registrationStatus: 'APPROVED',
    };
  }

  // 2. Check Supabase Auth session
  if (!isSupabaseConfigured()) {
    return UNAUTHENTICATED_SESSION;
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return UNAUTHENTICATED_SESSION;
    }

    // Enforce verified email before granting authenticated portal access
    if (!user.email_confirmed_at) {
      return UNAUTHENTICATED_SESSION;
    }

    const roles = await getUserRolesFromDb(user.id);
    const adminClient = createAdminClient();

    if (hasAdminRole(roles)) {
      return {
        authenticated: true,
        role: 'admin',
        userId: user.id,
        displayName: (user.user_metadata?.full_name as string) || user.email || 'Administrator',
        email: user.email || null,
        dashboardHref: '/admin/dashboard',
        registrationStatus: 'APPROVED',
      };
    }

    if (roles.includes('YUVA_COMMITTEE_MEMBER')) {
      const { data: cm } = await adminClient
        .from('yuva_committee_members')
        .select('full_name, registration_status')
        .eq('auth_user_id', user.id)
        .maybeSingle();

      return {
        authenticated: true,
        role: 'committee_member',
        userId: user.id,
        displayName: cm?.full_name || (user.user_metadata?.full_name as string) || 'Committee Member',
        email: user.email || null,
        dashboardHref: '/yuva-committee/dashboard',
        registrationStatus: (cm?.registration_status as 'PENDING' | 'APPROVED' | 'REJECTED') || 'PENDING',
      };
    }

    if (roles.includes('FAMILY_MEMBER')) {
      const { data: fm } = await adminClient
        .from('family_members')
        .select('full_name, registration_status')
        .eq('auth_user_id', user.id)
        .maybeSingle();

      return {
        authenticated: true,
        role: 'family_member',
        userId: user.id,
        displayName: fm?.full_name || (user.user_metadata?.full_name as string) || 'Family Member',
        email: user.email || null,
        dashboardHref: '/family/dashboard',
        registrationStatus: (fm?.registration_status as 'PENDING' | 'APPROVED' | 'REJECTED') || 'PENDING',
      };
    }

    return UNAUTHENTICATED_SESSION;
  } catch {
    return UNAUTHENTICATED_SESSION;
  }
}
