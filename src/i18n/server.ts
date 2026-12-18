import { cookies } from 'next/headers';
import enMessages from '../../messages/en.json';
import guMessages from '../../messages/gu.json';
import {
  DEFAULT_LOCALE,
  isValidLocale,
  Locale,
  LOCALE_COOKIE_NAME,
} from './config';

export type Messages = typeof enMessages;

const DICTIONARIES: Record<Locale, Messages> = {
  en: enMessages,
  gu: guMessages as Messages,
};

export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
    if (isValidLocale(raw)) {
      return raw;
    }
  } catch {
    // Fallback outside request context
  }
  return DEFAULT_LOCALE;
}

export function getMessages(locale: Locale): Messages {
  return DICTIONARIES[locale] || DICTIONARIES.en;
}
