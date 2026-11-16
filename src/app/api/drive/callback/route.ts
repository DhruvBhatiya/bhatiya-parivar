import { NextRequest, NextResponse } from 'next/server';
import { exchangeDriveCodeForTokens } from '@/lib/drive';
import { updateDBSettings } from '@/lib/db';

import fs from 'fs';
import path from 'path';

function updateEnvFile(key: string, value: string) {
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      let content = fs.readFileSync(envPath, 'utf-8');
      const regex = new RegExp(`^${key}=.*$`, 'm');
      if (regex.test(content)) {
        content = content.replace(regex, `${key}=${value}`);
      } else {
        content += `\n${key}=${value}`;
      }
      fs.writeFileSync(envPath, content, 'utf-8');
    }
  } catch (err) {
    console.warn(`Could not auto-write ${key} to .env.local:`, err);
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  const adminBaseUrl = new URL('/admin', request.nextUrl.origin);

  if (error) {
    adminBaseUrl.searchParams.set('tab', 'settings');
    adminBaseUrl.searchParams.set('drive_oauth_error', error);
    return NextResponse.redirect(adminBaseUrl);
  }

  if (!code) {
    adminBaseUrl.searchParams.set('tab', 'settings');
    adminBaseUrl.searchParams.set('drive_oauth_error', 'Missing authorization code');
    return NextResponse.redirect(adminBaseUrl);
  }

  try {
    const tokens = await exchangeDriveCodeForTokens(code);

    // Save tokens persistently in database.json so Drive stays connected permanently
    await updateDBSettings({
      driveAccessToken: tokens.accessToken,
      ...(tokens.refreshToken ? { driveRefreshToken: tokens.refreshToken } : {}),
      driveTokenExpiry: Date.now() + ((tokens.expiresIn || 3600) * 1000),
      lastSyncedAt: new Date().toISOString(),
    });

    // Auto-update .env.local on disk so the file is not empty
    if (tokens.refreshToken) {
      updateEnvFile('GOOGLE_DRIVE_REFRESH_TOKEN', tokens.refreshToken);
    }
    if (tokens.accessToken) {
      updateEnvFile('GOOGLE_DRIVE_ACCESS_TOKEN', tokens.accessToken);
    }

    console.log('\n================ GOOGLE DRIVE OAUTH TOKENS SAVED ================');
    if (tokens.refreshToken) console.log(`GOOGLE_DRIVE_REFRESH_TOKEN=${tokens.refreshToken}`);
    if (tokens.accessToken) console.log(`GOOGLE_DRIVE_ACCESS_TOKEN=${tokens.accessToken}`);
    console.log('==================================================================\n');

    const successRedirect = new URL('/admin', request.nextUrl.origin);
    successRedirect.searchParams.set('tab', 'upload-photo');
    successRedirect.searchParams.set('drive_oauth_success', 'true');

    const response = NextResponse.redirect(successRedirect);

    // Set secure token cookies for server actions
    if (tokens.accessToken) {
      response.cookies.set('drive_access_token', tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: tokens.expiresIn || 3600, // 1 hour
      });
    }

    if (tokens.refreshToken) {
      response.cookies.set('drive_refresh_token', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    return response;
  } catch (err: any) {
    console.error('Google Drive OAuth Callback error:', err);
    adminBaseUrl.searchParams.set('tab', 'settings');
    adminBaseUrl.searchParams.set('drive_oauth_error', encodeURIComponent(err.message || 'Failed Drive token exchange'));
    return NextResponse.redirect(adminBaseUrl);
  }
}
