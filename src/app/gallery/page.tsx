'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Camera, Plus, Expand, Calendar, Tag, AlertCircle, RefreshCw } from 'lucide-react';
import PhotoLightbox from '@/components/PhotoLightbox';
import { Photo } from '@/types';
import { BlurFade } from '@/components/magicui/blur-fade';
import { DotPattern } from '@/components/magicui/dot-pattern';
import PageSection from '@/components/layout/PageSection';

const CATEGORIES = ['All', 'Landscape', 'Street', 'Architecture', 'Portraits', 'Studio'];

export default function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const fetchPhotos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/photos');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch photos');
      }
      setPhotos(data.photos || []);
    } catch (err: any) {
      setError(err.message || 'Error loading gallery photos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'All') return photos;
    return photos.filter(
      (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [photos, selectedCategory]);

  return (
    <div className="relative w-full overflow-hidden">
      <PageSection index={0} className="relative space-y-8">
      <DotPattern className="opacity-20 [mask-image:radial-gradient(600px_circle_at_top,white,transparent)]" />
      <div className="space-y-8 relative z-10">
        {/* Header */}
        <BlurFade inView>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
              <Camera className="w-3.5 h-3.5" />
              <span>Visual Archive & Community Memories</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-black text-text-primary tracking-tight">
              Community Photo Gallery
            </h1>

            <p className="text-base text-text-secondary leading-relaxed">
              Curated photographic captures from our community gatherings, expeditions, family portraits, and festive occasions.
            </p>
          </div>

          {/* Action Links */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/admin?tab=photo-upload"
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 hover:from-orange-700 hover:via-amber-700 hover:to-rose-700 shadow-md shadow-orange-500/20 transition-all hover:scale-102"
            >
              <Plus className="w-4 h-4" />
              <span>Upload New Photo</span>
            </Link>
            <button
              onClick={fetchPhotos}
              disabled={loading}
              className="p-2.5 rounded-2xl border border-border bg-surface text-text-secondary hover:text-text-primary transition-colors shadow-2xs hover:border-primary/40 cursor-pointer"
              aria-label="Refresh gallery"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-primary' : ''}`} />
            </button>
          </div>
        </div>
        </BlurFade>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-border/80 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all shrink-0 ${
                  isSelected
                    ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-sm shadow-orange-500/25'
                    : 'bg-surface border border-border/80 text-text-secondary hover:text-text-primary hover:bg-surface-hover/80 hover:border-border-hover'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
        </div>
      </PageSection>

      <PageSection index={1} noBorder>
        {/* Gallery Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="aspect-4/5 rounded-3xl bg-surface-hover/80 border border-border animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 rounded-3xl border border-rose-500/20 bg-rose-500/5 text-center space-y-3 max-w-lg mx-auto">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <h3 className="text-base font-bold text-text-primary">Failed to load gallery</h3>
            <p className="text-xs text-text-secondary">{error}</p>
            <button
              onClick={fetchPhotos}
              className="px-5 py-2.5 rounded-2xl text-xs font-bold bg-primary text-white shadow-sm hover:bg-primary-hover transition-colors"
            >
              Retry
            </button>
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="p-12 rounded-3xl border border-border bg-surface text-center space-y-4 max-w-md mx-auto shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-surface-hover flex items-center justify-center mx-auto text-text-muted">
              <Camera className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">No photos in this category</h3>
            <p className="text-xs text-text-secondary">
              There are currently no photos categorized under &ldquo;{selectedCategory}&rdquo;.
            </p>
            <button
              onClick={() => setSelectedCategory('All')}
              className="px-4 py-2 rounded-2xl text-xs font-semibold bg-surface-hover border border-border text-text-primary hover:bg-surface-subtle"
            >
              View All Photos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setSelectedPhoto(photo)}
                className="group relative aspect-4/5 rounded-3xl overflow-hidden cursor-pointer border border-border/80 bg-surface shadow-xs hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5"
              >
                {/* Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.title}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    if (photo.driveFileId && e.currentTarget.src !== `/api/drive/file/${photo.driveFileId}`) {
                      e.currentTarget.src = `/api/drive/file/${photo.driveFileId}`;
                    }
                  }}
                />

                {/* Dark gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-75 group-hover:opacity-95 transition-opacity" />

                {/* Top Badge */}
                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-black/60 text-white backdrop-blur-md border border-white/15 shadow-xs">
                    {photo.category}
                  </span>
                </div>

                {/* Top Right Zoom Icon */}
                <div className="absolute top-3.5 right-3.5 opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100 p-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border border-white/20">
                  <Expand className="w-4 h-4" />
                </div>

                {/* Bottom Title & Description */}
                <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                  <h3 className="text-base font-bold truncate group-hover:text-amber-300 transition-colors">
                    {photo.title}
                  </h3>
                  {photo.description && (
                    <p className="text-xs text-gray-200 line-clamp-1">
                      {photo.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </PageSection>

      {/* Lightbox Modal */}
      <PhotoLightbox
        photo={selectedPhoto}
        photos={filteredPhotos}
        onClose={() => setSelectedPhoto(null)}
        onNavigate={(next) => setSelectedPhoto(next)}
      />
    </div>
  );
}
