'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, Calendar, Video, Camera, ArrowRight, Heart, Users, MapPin } from 'lucide-react';
import HeroSection from '@/components/HeroSection';
import FeaturedVideos from '@/components/FeaturedVideos';
import RecentPhotos from '@/components/RecentPhotos';
import ContactSection from '@/components/ContactSection';
import VideoModal from '@/components/VideoModal';
import PhotoLightbox from '@/components/PhotoLightbox';
import { YouTubeVideo, Photo, EventItem } from '@/types';

export default function HomePage() {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [videosRes, photosRes, eventsRes] = await Promise.all([
          fetch('/api/youtube/videos').then((r) => r.json()),
          fetch('/api/photos').then((r) => r.json()),
          fetch('/api/events').then((r) => r.json()),
        ]);

        if (videosRes.videos) setVideos(videosRes.videos);
        if (photosRes.photos) setPhotos(photosRes.photos);
        if (eventsRes.events) setEvents(eventsRes.events);
      } catch (err) {
        console.error('Error loading initial homepage data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleWatchLatest = () => {
    if (videos.length > 0) {
      setSelectedVideo(videos[0]);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <HeroSection onWatchLatest={handleWatchLatest} />

      {/* Featured Events Section */}
      {events.length > 0 && (
        <section className="py-20 border-t border-border bg-surface/50 relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Community Gatherings</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">
                  Events & Sammelan Highlights
                </h2>
                <p className="text-sm text-text-secondary max-w-xl">
                  Recent and upcoming gatherings, cultural festivities, and memorable family reunions.
                </p>
              </div>

              <Link
                href="/events"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-all hover:scale-102 self-start sm:self-auto"
              >
                <span>View All Events ({events.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {events.slice(0, 3).map((event) => {
                const photoCount =
                  event.photoCount !== undefined
                    ? event.photoCount
                    : (event.media?.filter((m) => m.mediaType === 'IMAGE').length || 0);

                return (
                  <article
                    key={event.id}
                    className="group rounded-3xl border border-border/80 bg-surface shadow-xs hover:shadow-2xl hover:border-primary/50 transition-all duration-300 overflow-hidden flex flex-col hover:-translate-y-1"
                  >
                    <Link
                      href={`/events/${event.slug}`}
                      className="relative aspect-16/10 overflow-hidden bg-surface-subtle"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={event.coverImage || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80'}
                        alt={event.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                      <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-xs font-bold bg-white/95 dark:bg-black/85 backdrop-blur-md text-text-primary shadow-xs">
                        {formatDate(event.eventDate)}
                      </div>
                      {photoCount > 0 && (
                        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-semibold backdrop-blur-md border border-white/10 flex items-center gap-1">
                          <span>📸</span>
                          <span>{photoCount} Photos</span>
                        </div>
                      )}
                    </Link>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase tracking-wider text-primary px-2 py-0.5 rounded-md bg-primary/10">
                            {event.category || 'Celebration'}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-text-primary group-hover:text-primary transition-colors line-clamp-1 leading-snug">
                          <Link href={`/events/${event.slug}`}>{event.title}</Link>
                        </h3>
                        {event.location && (
                          <div className="flex items-center gap-1.5 text-xs text-text-muted">
                            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span className="truncate">{event.location}</span>
                          </div>
                        )}
                        <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                          {event.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-border/80 flex items-center justify-between">
                        <span className="text-xs text-text-muted">Explore Album</span>
                        <Link
                          href={`/events/${event.slug}`}
                          className="text-xs font-bold text-primary group-hover:translate-x-1 transition-transform flex items-center gap-1"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Community Heritage & Pillars Section */}
      <section className="py-24 border-t border-border bg-surface-subtle/50 relative overflow-hidden">
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Visual Column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-8 rounded-3xl border border-border/90 bg-surface shadow-xl relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-primary/15 to-accent/10 rounded-full blur-2xl -z-1" />
                <div className="space-y-5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500/15 to-rose-500/15 text-primary flex items-center justify-center border border-primary/20">
                    <Sparkles className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-2xl font-black text-text-primary tracking-tight">
                    Preserving Legacy, Uniting Generations
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Bhatiya Parivar stands as a pillar of cultural unity, mutual support, education encouragement, and spiritual celebration across Gujarat and the diaspora.
                  </p>
                  <div className="pt-2 space-y-3">
                    {[
                      'Annual Family Sammelan & Sneh Milan',
                      'Navratri Devotional Garba Mahotsavs',
                      'Felicitation of Outstanding Scholars',
                      'Google Drive Integrated Event Albums'
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-xs font-semibold text-text-secondary">
                        <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <Heart className="w-3 h-3 text-primary fill-primary/30" />
                        </div>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Creative Pillars */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-secondary/10 text-secondary border border-secondary/20">
                <Users className="w-3.5 h-3.5" />
                <span>Our Community Pillars</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">
                Rooted in rich tradition, looking toward a vibrant future.
              </h2>

              <p className="text-base text-text-secondary leading-relaxed">
                From organizing youth sports tournaments to festive Diwali Milan gatherings, each event reinforces the collective bond of Bhatiya Parivar.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                <div className="p-5 rounded-2xl border border-border bg-surface space-y-3 hover:border-primary/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-text-primary">Sammelan & Fest</h4>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Memorable gatherings with elder blessings and joyous get-togethers.
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-border bg-surface space-y-3 hover:border-primary/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                    <Video className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-text-primary">Cultural Videos</h4>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    High definition video recordings of Garba, speeches, and programs.
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-border bg-surface space-y-3 hover:border-primary/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                    <Camera className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-text-primary">Photo Archive</h4>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Permanent cloud-stored galleries organized by dedicated event folders.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Videos Section */}
      <FeaturedVideos
        videos={videos}
        onSelectVideo={(video) => setSelectedVideo(video)}
      />

      {/* Recent Photos Section */}
      <RecentPhotos
        photos={photos}
        onSelectPhoto={(photo) => setSelectedPhoto(photo)}
      />

      {/* Contact Section */}
      <ContactSection />

      {/* Interactive Modals */}
      <VideoModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />

      <PhotoLightbox
        photo={selectedPhoto}
        photos={photos}
        onClose={() => setSelectedPhoto(null)}
        onNavigate={(nextPhoto) => setSelectedPhoto(nextPhoto)}
      />
    </div>
  );
}
