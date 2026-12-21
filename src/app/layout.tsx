import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Poppins, Inter, Playfair_Display, Noto_Sans_Gujarati } from 'next/font/google';
import './globals.css';
import PublicLayout from '@/components/layout/PublicLayout';
import LanguageProviderServer from '@/i18n/LanguageProviderServer';
import { ToastProvider } from '@/components/Toast';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { SpeedInsights } from '@vercel/speed-insights/next';

const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
});

const notoGujarati = Noto_Sans_Gujarati({
  variable: '--font-noto-gujarati',
  subsets: ['gujarati', 'latin'],
  weight: ['400', '500', '600', '700'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://bhatiyaparivar.com'),
  title: {
    default: 'Bhatiya Parivar – Family Unity, Culture & Events',
    template: '%s | Bhatiya Parivar',
  },
  description: 'Official portal of Bhatiya Parivar. Celebrating family unity, togetherness, traditions, community sammelan, festivals, and memories.',
  keywords: [
    'Bhatiya Parivar',
    'Bhatiya Community',
    'Bhatiya Family',
    'Family Sammelan',
    'Navratri Mahotsav',
    'Cultural Events',
    'Community Events',
    'Tradition & Culture'
  ],
  authors: [{ name: 'Bhatiya Parivar' }],
  alternates: {
    languages: {
      en: '/en',
      gu: '/gu',
    },
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
  },
  openGraph: {
    title: 'Bhatiya Parivar – Family Unity, Culture & Events',
    description: 'Official portal of Bhatiya Parivar. Celebrating family togetherness, rich traditions, community gatherings, and memories.',
    type: 'website',
    siteName: 'Bhatiya Parivar',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bhatiya Parivar – Family Unity, Culture & Events',
    description: 'Official portal of Bhatiya Parivar celebrating family togetherness, rich traditions, and events.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable} ${playfair.variable} ${notoGujarati.variable} antialiased`}>
      <body className="min-h-screen flex flex-col bg-background text-text-primary selection:bg-primary/20 selection:text-primary">
        <ToastProvider>
          <Suspense fallback={<div className="min-h-screen bg-background" />}>
            <LanguageProviderServer>
              <AuthProvider>
                <PublicLayout>{children}</PublicLayout>
              </AuthProvider>
            </LanguageProviderServer>
          </Suspense>
        </ToastProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
