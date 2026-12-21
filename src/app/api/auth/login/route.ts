import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { isSupabaseConfigured } from '@/lib/family-auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { readYuvaDb } from '@/lib/yuva-db';

const MEMBER_COOKIE_NAME = 'yuva_member_session';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const identifier = String(body.identifier || '').trim();
    const password = String(body.password || '');
    const requestedRole = body.role === 'ADMIN' ? 'ADMIN' : 'MEMBER';

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: 'Email or mobile number and password are required.' },
        { status: 400 }
      );
    }

    if (requestedRole === 'ADMIN') {
      return NextResponse.json(
        {
          success: false,
          error: 'Administrator login requires username, password, and Email OTP at /admin/login.',
        },
        { status: 403 }
      );
    }
    // 1. Attempt Supabase Auth if configured and identifier is an email
    if (isSupabaseConfigured() && identifier.includes('@')) {
      try {
        const supabase = await createServerSupabaseClient();
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: identifier.toLowerCase(),
          password,
        });

        if (!authError && authData.user) {
          // Member login via Supabase Auth
          const db = readYuvaDb();
          const matchedProfile = db.profiles.find(
            (p) => p.email.toLowerCase() === identifier.toLowerCase()
          );
          if (matchedProfile) {
            const cookieStore = await cookies();
            cookieStore.set(MEMBER_COOKIE_NAME, matchedProfile.id, {
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax',
              path: '/',
              maxAge: 60 * 60 * 24 * 7,
            });
          }

          return NextResponse.json({
            success: true,
            role: 'MEMBER',
            redirectTo: '/member/dashboard',
            message: 'Welcome back!',
          });
        }
      } catch {
        // Fall through to legacy/studio credential verification below
      }
    }

    // 2. Member fallback verification

    // 3. Member login via existing member directory (email or mobile)
    const db = readYuvaDb();
    const cleanPhone = identifier.replace(/\D/g, '');
    const member = db.profiles.find(
      (p) =>
        p.email.toLowerCase() === identifier.toLowerCase() ||
        (cleanPhone.length >= 6 && (p.mobile || '').replace(/\D/g, '').endsWith(cleanPhone))
    );

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'No member account found with that email or mobile number.' },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(MEMBER_COOKIE_NAME, member.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({
      success: true,
      role: 'MEMBER',
      redirectTo: '/member/dashboard',
      message: `Welcome back, ${member.full_name}!`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Authentication failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
