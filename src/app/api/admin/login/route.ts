import { NextRequest, NextResponse } from 'next/server';
import { setAdminSession, verifyAdminPassword } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/family-auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getUserRolesFromDb, hasAdminRole } from '@/lib/portal-auth';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const identifier = String(body.identifier || '').trim();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    // 1. Try Supabase Auth first when identifier is an email
    if (isSupabaseConfigured() && identifier.includes('@')) {
      const supabase = await createServerSupabaseClient();
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: identifier.toLowerCase(),
        password,
      });

      if (!authError && authData.user) {
        const roles = await getUserRolesFromDb(authData.user.id);
        if (!hasAdminRole(roles)) {
          await supabase.auth.signOut();
          return NextResponse.json(
            {
              success: false,
              error: 'Access denied: Your account does not have Administrator privileges.',
            },
            { status: 403 }
          );
        }

        await setAdminSession();
        return NextResponse.json({
          success: true,
          role: 'ADMIN',
          redirectTo: '/admin/dashboard',
          message: 'Authenticated as Administrator.',
        });
      }
    }

    // 2. Fallback to configured Admin Studio credentials
    const configuredAdminEmail = (
      process.env.ADMIN_EMAIL || 'admin@bhatiyaparivar.com'
    ).toLowerCase();
    const normalizedId = identifier.toLowerCase();
    const isValidAdminId = normalizedId === 'admin' || normalizedId === configuredAdminEmail;
    const isValidPassword = await verifyAdminPassword(password);

    if (!isValidAdminId || !isValidPassword) {
      return NextResponse.json(
        { success: false, error: 'Invalid administrator credentials.' },
        { status: 401 }
      );
    }

    await setAdminSession();
    return NextResponse.json({
      success: true,
      role: 'ADMIN',
      redirectTo: '/admin/dashboard',
      message: 'Authenticated as Administrator.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Admin authentication failed.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
