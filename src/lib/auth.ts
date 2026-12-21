import { cookies } from 'next/headers';
import { signToken, verifyToken } from './auth-security';

export const ADMIN_COOKIE_NAME = 'creator_admin_session';
const DEFAULT_ADMIN_PASSWORD = 'admin';
const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

interface AdminSessionPayload extends Record<string, unknown> {
  role: 'admin';
  sub: string;
  iat: number;
  exp: number;
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const configuredPassword = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
  return password === configuredPassword;
}

export async function setAdminSession(adminIdentifier = 'ADMIN'): Promise<void> {
  const cookieStore = await cookies();
  const now = Date.now();
  const sessionToken = signToken({
    role: 'admin',
    sub: adminIdentifier,
    iat: now,
    exp: now + ADMIN_SESSION_TTL_MS,
  });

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
  cookieStore.delete('admin_otp_challenge');
}

export async function getAdminSessionPayload(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE_NAME);
  if (!session?.value) return null;
  const payload = verifyToken<AdminSessionPayload>(session.value);
  if (!payload || payload.role !== 'admin') return null;
  return payload;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const payload = await getAdminSessionPayload();
  return Boolean(payload);
}
