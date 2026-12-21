import { NextResponse } from 'next/server';
import { clearAdminSession } from '@/lib/auth';
import { requireFamilyAdmin } from '@/lib/family-auth';

export async function GET() {
  const auth = await requireFamilyAdmin();
  return NextResponse.json(
    { authenticated: auth.authorized },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
  );
}

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: 'Password-only admin login is disabled. Please use /admin/login with username, password, and Email OTP.',
    },
    { status: 403 }
  );
}

export async function DELETE() {
  await clearAdminSession();
  return NextResponse.json({ success: true, message: 'Logged out successfully' });
}
