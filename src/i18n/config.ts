export type Locale = 'en' | 'gu';

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE_NAME = 'bp_lang';

export function isValidLocale(value: string | undefined | null): value is Locale {
  return value === 'en' || value === 'gu';
}

export function pickLocalizedText(
  locale: Locale,
  enText?: string | null,
  guText?: string | null
): string {
  if (locale === 'gu' && guText && guText.trim().length > 0) {
    return guText;
  }
  return enText || '';
}
