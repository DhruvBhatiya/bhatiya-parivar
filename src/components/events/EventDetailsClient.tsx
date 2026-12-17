'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Share2,
  X,
  Play,
  Download,
  Image as ImageIcon,
  Video,
  Check,
  Maximize2
} from 'lucide-react';
import { EventItem, EventMedia } from '@/types';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';

interface EventDetailsClientProps {
  event: EventItem;
}

export default function EventDetailsClient({ event }: EventDetailsClientProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<EventMedia | null>(null);
  const [copied, setCopied] = useState(false);

  // Filter media into photos and videos
  const photos = (event.media || []).filter((m) => m.mediaType === 'IMAGE');
  const videos = (event.media || []).filter((m) => m.mediaType === 'VIDEO');

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const handleShare = async () => {
    if (typeof window !== 'undefined') {
      const url = window.location.href;
      if (navigator.share) {
        try {
          await navigator.share({
            title: event.title,
            text: event.description,
            url,
          });
          return;
        } catch {
          // fallback to clipboard
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch (err) {
        console.error('Clipboard copy failed:', err);
      }
    }
  };

  // Lightbox navigation
  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedPhotoIndex !== null) {
      setSelectedPhotoIndex((selectedPhotoIndex - 1 + photos.length) % photos.length);
    }
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedPhotoIndex !== null) {
      setSelectedPhotoIndex((selectedPhotoIndex + 1) % photos.length);
    }
  };

  // Helper to extract YouTube ID
  const getYouTubeId = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : null;
  };

  return (
    <div className="py-8 sm:py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Navigation Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-text-secondary">
          <Link href="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/events" className="hover:text-primary transition-colors">
            Events
          </Link>
          <span>/</span>
          <span className="text-text-primary font-semibold truncate max-w-xs sm:max-w-md">
            {event.title}
          </span>
        </nav>

        {/* Hero Banner Header */}
        <BlurFade inView>
        <div className="relative rounded-3xl border border-border bg-surface overflow-hidden shadow-xs">
          <BorderBeam size={140} duration={11} colorFrom="#ea580c" colorTo="#d97706" />
          <div className="relative aspect-21/9 min-h-[260px] sm:min-h-[360px] w-full bg-surface-subtle">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={event.coverImage || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=85'}
              alt={event.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

            {/* Content overlay */}
            <div className="absolute bottom-6 left-6 right-6 text-white space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary text-white shadow-xs">
                  {event.category || 'Cultural Event'}
                </span>

                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-black/60 backdrop-blur-md">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>{formatDate(event.eventDate)}</span>
                </div>

                {event.location && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-black/60 backdrop-blur-md">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    <span>{event.location}</span>
                  </div>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
                {event.title}
              </h1>
            </div>
          </div>

          {/* Details Bar & Share */}
          <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border-t border-border">
            <div className="space-y-2 max-w-3xl">
              <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
                About this Celebration
              </h2>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold border border-border bg-surface-subtle hover:bg-surface text-text-primary shadow-xs transition-all hover:scale-102"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4 text-primary" />}
                <span>{copied ? 'Link Copied!' : 'Share Event'}</span>
              </button>

              <Link
                href="/events"
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold text-text-secondary hover:text-text-primary border border-border bg-surface shadow-xs transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>All Events</span>
              </Link>
            </div>
          </div>
        </div>
        </BlurFade>

        {/* Photo Gallery Section */}
        {photos.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
                  <ImageIcon className="w-4 h-4" />
                  <span>Event Photo Gallery</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-text-primary">
                  Memories & Captured Moments ({photos.length})
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {photos.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedPhotoIndex(idx)}
                  className="group relative aspect-4/3 rounded-2xl overflow-hidden border border-border bg-surface cursor-pointer shadow-xs hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.mediaUrl}
                    alt={item.title || `${event.title} photo ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="w-10 h-10 rounded-full bg-white/90 text-primary flex items-center justify-center shadow-md scale-75 group-hover:scale-100 transition-transform">
                      <Maximize2 className="w-5 h-5" />
                    </div>
                  </div>

                  {item.title && (
                    <div className="absolute bottom-0 inset-x-0 p-2.5 bg-gradient-to-t from-black/80 to-transparent text-white text-[11px] font-medium line-clamp-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.title}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Video Gallery Section */}
        {videos.length > 0 && (
          <section className="space-y-6 pt-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-600 uppercase tracking-wider">
                <Video className="w-4 h-4" />
                <span>Video Highlights</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-text-primary">
                Event Video Recordings & Speeches ({videos.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {videos.map((vid) => {
                const ytId = getYouTubeId(vid.mediaUrl);
                return (
                  <div
                    key={vid.id}
                    className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xs hover:shadow-md transition-all space-y-3 p-4"
                  >
                    <div className="relative aspect-16/9 rounded-2xl overflow-hidden bg-black">
                      {ytId ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${ytId}`}
                          title={vid.title || 'Event Video'}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      ) : (
                        <video
                          src={vid.mediaUrl}
                          controls
                          poster={vid.thumbnailUrl}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    {vid.title && (
                      <h3 className="text-sm font-bold text-text-primary px-1">
                        {vid.title}
                      </h3>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Lightbox Modal */}
        {selectedPhotoIndex !== null && photos[selectedPhotoIndex] && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-in fade-in duration-200"
            onClick={() => setSelectedPhotoIndex(null)}
          >
            {/* Top Toolbar */}
            <div className="absolute top-4 inset-x-4 flex items-center justify-between text-white z-10">
              <div className="flex items-center gap-2 text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-md">
                <span>{selectedPhotoIndex + 1} / {photos.length}</span>
                {photos[selectedPhotoIndex].title && (
                  <>
                    <span>•</span>
                    <span className="truncate max-w-xs">{photos[selectedPhotoIndex].title}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={photos[selectedPhotoIndex].mediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  onClick={(e) => e.stopPropagation()}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Download image"
                >
                  <Download className="w-5 h-5" />
                </a>

                <button
                  onClick={() => setSelectedPhotoIndex(null)}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Close lightbox"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Main Lightbox Image */}
            <div
              className="relative max-w-5xl max-h-[82vh] w-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[selectedPhotoIndex].mediaUrl}
                alt={photos[selectedPhotoIndex].title || event.title}
                className="max-h-[82vh] max-w-full object-contain rounded-xl shadow-2xl select-none"
              />
            </div>

            {/* Prev / Next controls */}
            {photos.length > 1 && (
              <>
                <button
                  onClick={handlePrevPhoto}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all hover:scale-110 active:scale-95"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>

                <button
                  onClick={handleNextPhoto}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all hover:scale-110 active:scale-95"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

