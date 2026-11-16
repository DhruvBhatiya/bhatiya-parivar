import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForTokens } from '@/lib/youtube';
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
    adminBaseUrl.searchParams.set('oauth_error', error);
    return NextResponse.redirect(adminBaseUrl);
  }

  if (!code) {
    adminBaseUrl.searchParams.set('oauth_error', 'Missing authorization code');
    return NextResponse.redirect(adminBaseUrl);
  }

  try {
    const tokens = await exchangeCodeForTokens(code);
    
    // Auto-update .env.local on disk
    if (tokens.refreshToken) {
      updateEnvFile('YOUTUBE_REFRESH_TOKEN', tokens.refreshToken);
    }
    if (tokens.accessToken) {
      updateEnvFile('YOUTUBE_ACCESS_TOKEN', tokens.accessToken);
    }

    // Print tokens directly to terminal so you can copy to .env.local
    console.log('\n================ YOUTUBE OAUTH TOKENS ================');
    if (tokens.refreshToken) console.log(`YOUTUBE_REFRESH_TOKEN=${tokens.refreshToken}`);
    if (tokens.accessToken) console.log(`YOUTUBE_ACCESS_TOKEN=${tokens.accessToken}`);
    console.log('======================================================\n');
    await updateDBSettings({
      lastSyncedAt: new Date().toISOString(),
    });

    const successRedirect = new URL('/admin', request.nextUrl.origin);
    successRedirect.searchParams.set('tab', 'settings');
    successRedirect.searchParams.set('oauth_success', 'true');

    const response = NextResponse.redirect(successRedirect);
    
    // Set secure token cookies for server actions
    if (tokens.accessToken) {
      response.cookies.set('yt_access_token', tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: tokens.expiresIn || 3600, // 1 hour
      });
    }

    if (tokens.refreshToken) {
      response.cookies.set('yt_refresh_token', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    return response;
  } catch (err: any) {
    console.error('OAuth Callback error:', err);
    adminBaseUrl.searchParams.set('oauth_error', encodeURIComponent(err.message || 'Failed token exchange'));
    return NextResponse.redirect(adminBaseUrl);
  }
}
