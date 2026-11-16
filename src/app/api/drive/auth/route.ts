import { NextResponse } from 'next/server';
import { getGoogleDriveOAuthURL } from '@/lib/drive';

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      {
        error: 'GOOGLE_CLIENT_ID is not configured in .env',
        instructions: 'Please configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable Google Drive OAuth.',
      },
      { status: 400 }
    );
  }

  const oauthUrl = getGoogleDriveOAuthURL();
  return NextResponse.redirect(oauthUrl);
}
