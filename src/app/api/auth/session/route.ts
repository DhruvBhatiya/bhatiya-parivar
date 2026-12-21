import { NextResponse } from 'next/server';
import { getAuthenticatedSession } from '@/lib/auth-session';

export async function GET() {
  const session = await getAuthenticatedSession();
  return NextResponse.json(
    {
      success: true,
      ...session,
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}
