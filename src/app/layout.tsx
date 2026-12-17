import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ToastProvider } from '@/components/Toast';
import { SpeedInsights } from '@vercel/speed-insights/next';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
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
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-screen flex flex-col bg-background text-text-primary selection:bg-primary/20 selection:text-primary">
        <ToastProvider>
          <Suspense fallback={<div className="h-16 w-full bg-background" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">
            {children}
          </main>
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </ToastProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
