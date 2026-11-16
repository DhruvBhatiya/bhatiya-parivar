'use client';

import React from 'react';
import Link from 'next/link';
import { Camera, ArrowRight, Expand } from 'lucide-react';
import { Photo } from '@/types';

interface RecentPhotosProps {
  photos: Photo[];
  onSelectPhoto: (photo: Photo) => void;
}

export default function RecentPhotos({ photos, onSelectPhoto }: RecentPhotosProps) {
  const displayPhotos = photos.slice(0, 4);

  return (
    <section className="py-20 border-t border-border bg-background relative overflow-hidden">
      <div className="absolute top-1/2 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 border border-primary/20 mb-3">
              <Camera className="w-3.5 h-3.5 text-primary" />
              <span>Through The Lens</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">
              Community Photo Gallery
            </h2>
            <p className="text-sm text-text-secondary mt-1 max-w-xl">
              Cherished moments from our sammelans, cultural performances, sports tournaments, and award ceremonies.
            </p>
          </div>

          <Link
            href="/gallery"
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-all hover:scale-102"
          >
            <span>View complete gallery</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Photo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayPhotos.map((photo) => (
            <div
              key={photo.id}
              onClick={() => onSelectPhoto(photo)}
              className="group relative aspect-4/5 rounded-3xl overflow-hidden cursor-pointer border border-border/80 bg-surface shadow-xs hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5"
            >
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

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

              {/* Top Category Badge */}
              <div className="absolute top-3.5 left-3.5">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-black/60 text-white backdrop-blur-md border border-white/15 shadow-xs">
                  {photo.category}
                </span>
              </div>

              {/* Expand Icon */}
              <div className="absolute top-3.5 right-3.5 opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100 p-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border border-white/20">
                <Expand className="w-4 h-4" />
              </div>

              {/* Bottom Caption */}
              <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                <h3 className="text-base font-bold truncate group-hover:text-amber-300 transition-colors">
                  {photo.title}
                </h3>
                <p className="text-xs text-gray-200 line-clamp-1">
                  {photo.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
