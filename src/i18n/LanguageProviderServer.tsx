import React from 'react';
import { getServerLocale } from './server';
import { LanguageProvider } from './LanguageContext';

export default async function LanguageProviderServer({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getServerLocale();
  return <LanguageProvider initialLocale={locale}>{children}</LanguageProvider>;
}
