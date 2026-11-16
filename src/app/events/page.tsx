import type { Metadata } from 'next';
import { getEvents } from '@/lib/db';
import EventsListingClient from '@/components/events/EventsListingClient';

export const metadata: Metadata = {
  title: 'Events & Sammelan Celebrations',
  description: 'Explore upcoming and celebrated Bhatiya Parivar community gatherings, annual sammelans, cultural ras-garba festivals, and memories.',
  alternates: {
    canonical: '/events',
  },
  openGraph: {
    title: 'Events & Sammelan Celebrations | Bhatiya Parivar',
    description: 'Explore upcoming and celebrated Bhatiya Parivar community gatherings, annual sammelans, cultural ras-garba festivals, and memories.',
    url: '/events',
    type: 'website',
    siteName: 'Bhatiya Parivar',
  },
};

export default async function EventsPage() {
  const events = await getEvents({ status: 'published' });

  return (
    <main>
      <EventsListingClient initialEvents={events} />
    </main>
  );
}

