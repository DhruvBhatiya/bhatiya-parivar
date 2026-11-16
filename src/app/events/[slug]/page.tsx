import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getEventBySlug } from '@/lib/db';
import EventDetailsClient from '@/components/events/EventDetailsClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();
  const event = await getEventBySlug(normalizedSlug, { includeDraft: true });

  if (!event) {
    return {
      title: 'Event Not Found | Bhatiya Parivar',
      robots: { index: false, follow: false },
    };
  }

  // Prevent draft/unpublished events from search engine indexing
  if (event.status !== 'published') {
    return {
      title: `${event.title} (Draft Preview) | Bhatiya Parivar`,
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bhatiyaparivar.com';
  const canonicalUrl = `${siteUrl}/events/${normalizedSlug}`;
  const metaDescription = event.description
    ? event.description.length > 160
      ? `${event.description.substring(0, 157)}...`
      : event.description
    : `Celebration details, photos and video gallery for ${event.title} organized by Bhatiya Parivar.`;

  return {
    title: `${event.title} | Bhatiya Parivar`,
    description: metaDescription,
    alternates: {
      canonical: `/events/${normalizedSlug}`,
    },
    openGraph: {
      title: `${event.title} | Bhatiya Parivar Events`,
      description: metaDescription,
      url: `/events/${normalizedSlug}`,
      type: 'article',
      images: event.coverImage
        ? [
            {
              url: event.coverImage,
              alt: `${event.title} - Bhatiya Parivar Celebration`,
            },
          ]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${event.title} | Bhatiya Parivar Events`,
      description: metaDescription,
      images: event.coverImage ? [event.coverImage] : [],
    },
  };
}

export default async function EventDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const event = await getEventBySlug(slug.toLowerCase(), { includeDraft: true });

  if (!event) {
    notFound();
  }

  // Schema.org Event Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.description,
    startDate: event.eventDate,
    endDate: event.eventDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.location || 'Bhatiya Parivar Community Hall',
      address: {
        '@type': 'PostalAddress',
        addressLocality: event.location || 'Gujarat, India',
        addressCountry: 'IN',
      },
    },
    image: event.coverImage ? [event.coverImage] : [],
    organizer: {
      '@type': 'Organization',
      name: 'Bhatiya Parivar',
      url: 'https://bhatiyaparivar.com',
    },
  };

  return (
    <main>
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EventDetailsClient event={event} />
    </main>
  );
}

