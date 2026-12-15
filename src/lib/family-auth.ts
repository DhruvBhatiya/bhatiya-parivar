import { isAdminAuthenticated } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface AdminAuthResult {
  authorized: boolean;
  adminIdentifier: string;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    url &&
      serviceKey &&
      !url.includes('placeholder.supabase.co') &&
      !url.includes('your-project.supabase.co') &&
      !serviceKey.includes('placeholder') &&
      !serviceKey.includes('your-service-role-key')
  );
}

/**
 * Verifies admin authorization using either:
 * 1) Existing Admin Studio session cookie (`isAdminAuthenticated()`), OR
 * 2) Authenticated Supabase user with an admin role in `public.user_roles`.
 */
export async function requireFamilyAdmin(): Promise<AdminAuthResult> {
  // 1. Existing Admin Studio cookie session
  const cookieAuthed = await isAdminAuthenticated();
  if (cookieAuthed) {
    return { authorized: true, adminIdentifier: 'ADMIN_STUDIO' };
  }

  // 2. Supabase RBAC check
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const adminClient = createAdminClient();
        const { data: roles } = await adminClient
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .in('role', ['SUPER_ADMIN', 'COMMITTEE_ADMIN', 'TREASURER', 'SECRETARY']);

        if (roles && roles.length > 0) {
          return {
            authorized: true,
            adminIdentifier: user.email || user.id,
          };
        }
      }
    } catch {
      // Fall through to unauthorized
    }
  }

  return { authorized: false, adminIdentifier: '' };
}
