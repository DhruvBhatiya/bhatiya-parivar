import { cookies } from 'next/headers';
import { createServerSupabaseClient } from './supabase/server';
import { signToken, verifyToken } from './auth-security';

export const PENDING_OTP_COOKIE_NAME = 'pending_otp_verification';
export const ADMIN_OTP_COOKIE_NAME = 'admin_otp_challenge';
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const MAX_OTP_ATTEMPTS = 5;

export interface OtpChallengePayload extends Record<string, unknown> {
  portal: 'family' | 'yuva' | 'admin';
  email: string;
  userId: string;
  attempts: number;
  lastSentAt: number;
  exp: number;
}

export async function setOtpChallengeCookie(
  cookieName: string,
  payload: OtpChallengePayload,
  maxAgeSeconds = 600
): Promise<void> {
  const cookieStore = await cookies();
  const signed = signToken(payload);
  cookieStore.set(cookieName, signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeSeconds,
  });
}

export async function getOtpChallengeCookie(
  cookieName: string
): Promise<OtpChallengePayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(cookieName)?.value;
  if (!raw) return null;
  return verifyToken<OtpChallengePayload>(raw);
}

export async function clearOtpChallengeCookie(cookieName: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}

export async function sendSupabaseEmailOtp(email: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: email.toLowerCase(),
    options: {
      shouldCreateUser: false,
    },
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function verifySupabaseEmailOtp(
  email: string,
  token: string
): Promise<{ ok: boolean; userId?: string; error?: string }> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.verifyOtp({
    email: email.toLowerCase(),
    token: token.trim(),
    type: 'email',
  });
  if (error || !data.user) {
    return { ok: false, error: error?.message || 'Invalid or expired OTP.' };
  }
  return { ok: true, userId: data.user.id };
}
