'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  messages: Messages;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  messages: enMessages,
});

export function LanguageProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LOCALE_COOKIE_NAME, locale);
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [locale]);

  useEffect(() => {
    // Sync from cookie/localStorage on mount if needed without causing mismatch
    if (typeof window === 'undefined') return;
    const cookieMatch = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${LOCALE_COOKIE_NAME}=`));
    const cookieVal = cookieMatch?.split('=')[1];
    if (isValidLocale(cookieVal) && cookieVal !== locale) {
      setLocaleState(cookieVal);
    }
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setLocaleState(next);

      if (typeof document !== 'undefined') {
        document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
        document.documentElement.lang = next;
      }
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(LOCALE_COOKIE_NAME, next);
        } catch {
          // Ignore storage quota errors
        }
      }
      // Refresh server components on the current route without navigating away
      router.refresh();
    },
    [locale, router]
  );

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        messages: DICTIONARIES[locale] || enMessages,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
