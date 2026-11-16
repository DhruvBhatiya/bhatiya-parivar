import { cookies } from 'next/headers';

const ADMIN_COOKIE_NAME = 'creator_admin_session';
const DEFAULT_ADMIN_PASSWORD = 'admin';

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const configuredPassword = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
  return password === configuredPassword;
}

export async function setAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionToken = Buffer.from(`session-${Date.now()}-authenticated`).toString('base64');
  
  cookieStore.set(ADMIN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE_NAME);
  return Boolean(session && session.value && session.value.length > 5);
}
