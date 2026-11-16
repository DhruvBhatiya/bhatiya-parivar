'use client';

import React from 'react';
import Link from 'next/link';
import { Play, Calendar, Eye, ArrowRight } from 'lucide-react';
import { Youtube } from './BrandIcons';
import { YouTubeVideo } from '@/types';

interface FeaturedVideosProps {
  videos: YouTubeVideo[];
  onSelectVideo: (video: YouTubeVideo) => void;
}

export default function FeaturedVideos({ videos, onSelectVideo }: FeaturedVideosProps) {
  const displayVideos = videos.slice(0, 3);

  return (
    <section className="py-20 border-t border-border bg-surface/40 relative overflow-hidden">
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-rose-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20 mb-3">
              <Youtube className="w-3.5 h-3.5 fill-rose-500" />
              <span>Cultural Video Library</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">
              Featured Community Videos
            </h2>
            <p className="text-sm text-text-secondary mt-1 max-w-xl">
              Annual sammelans, Raas-Garba highlights, youth celebrations, and elder felicitations captured on video.
            </p>
          </div>

          <Link
            href="/videos"
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-all hover:scale-102"
          >
            <span>Explore all videos</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Video Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayVideos.map((video) => {
            const formattedDate = new Date(video.publishedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div
                key={video.id}
                onClick={() => onSelectVideo(video)}
                className="group cursor-pointer rounded-3xl border border-border/80 bg-surface overflow-hidden shadow-xs hover:shadow-2xl hover:border-primary/50 transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
              >
                {/* Thumbnail Container */}
                <div className="relative aspect-video bg-black/90 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                  />

                  {/* Dark overlay on hover with play button */}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 transform scale-90 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                      <Play className="w-6 h-6 fill-white translate-x-0.5" />
                    </div>
                  </div>

                  {/* Duration Badge */}
                  {video.duration && (
                    <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-black/80 text-white text-[11px] font-bold tracking-wider backdrop-blur-md border border-white/10">
                      {video.duration}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-text-primary line-clamp-2 group-hover:text-primary transition-colors leading-snug">
                      {video.title}
                    </h3>
                    <p className="text-xs text-text-secondary line-clamp-2 mt-2 leading-relaxed">
                      {video.description}
                    </p>
                  </div>

                  {/* Stats & Meta */}
                  <div className="flex items-center justify-between pt-3 border-t border-border text-xs text-text-muted">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-text-muted" />
                      {formattedDate}
                    </span>
                    {video.viewCount && (
                      <span className="flex items-center gap-1.5 font-semibold text-rose-500">
                        <Eye className="w-3.5 h-3.5" />
                        {video.viewCount} views
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
