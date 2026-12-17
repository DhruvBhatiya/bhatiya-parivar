import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { clearAdminSession } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/family-auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    await clearAdminSession();
    const cookieStore = await cookies();
    cookieStore.delete('yuva_member_session');

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createServerSupabaseClient();
        await supabase.auth.signOut();
      } catch {
        // Ignore if no supabase session
      }
    }

    return NextResponse.json({ success: true, message: 'Logged out successfully.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Logout failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
