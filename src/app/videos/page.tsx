'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Search, Play, Calendar, Eye, AlertCircle, RefreshCw, Filter } from 'lucide-react';
import { Youtube } from '@/components/BrandIcons';
import VideoModal from '@/components/VideoModal';
import { YouTubeVideo } from '@/types';
import { BlurFade } from '@/components/magicui/blur-fade';
import { DotPattern } from '@/components/magicui/dot-pattern';

export default function VideosPage() {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);

  const fetchVideos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/youtube/videos');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch videos');
      }
      setVideos(data.videos || []);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred while loading videos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // Collect all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    videos.forEach((v) => {
      v.tags?.forEach((t) => tagSet.add(t));
    });
    return ['All', ...Array.from(tagSet)];
  }, [videos]);

  // Filtered videos based on query & tag
  const filteredVideos = useMemo(() => {
    return videos.filter((v) => {
      const matchesQuery =
        v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag =
        selectedTag === 'All' || (v.tags && v.tags.includes(selectedTag));
      return matchesQuery && matchesTag;
    });
  }, [videos, searchQuery, selectedTag]);

  return (
    <div className="py-12 sm:py-20 relative overflow-hidden">
      <DotPattern className="opacity-20 [mask-image:radial-gradient(600px_circle_at_top,white,transparent)]" />
      <div className="absolute top-10 right-1/4 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12 relative z-10">
        {/* Header */}
        <BlurFade inView>
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
            <Youtube className="w-3.5 h-3.5 fill-rose-500" />
            <span>Community Video Archive</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-text-primary tracking-tight">
            Cultural Videos & Highlights
          </h1>

          <p className="text-base text-text-secondary leading-relaxed">
            Browse through our Bhatiya Parivar YouTube videos, event highlights, speeches, and garba celebrations. Click any video card to stream it instantly in high-definition.
          </p>
        </div>
        </BlurFade>

        {/* Controls: Search Bar & Tags */}
        <div className="space-y-4 p-5 rounded-3xl border border-border/80 bg-surface/90 backdrop-blur-md shadow-xs">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search videos by title or topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-border bg-surface-subtle/80 text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all shadow-2xs"
              />
            </div>

            {/* Refresh Button */}
            <button
              onClick={fetchVideos}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold border border-border/80 bg-surface-subtle/80 hover:bg-surface text-text-secondary hover:text-text-primary transition-all self-stretch sm:self-auto justify-center shadow-2xs hover:border-primary/40"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-primary' : ''}`} />
              <span>Refresh Feed</span>
            </button>
          </div>

          {/* Tag Pills */}
          {allTags.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
              <Filter className="w-3.5 h-3.5 text-text-muted shrink-0" />
              {allTags.map((tag) => {
                const isSelected = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold shrink-0 transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs font-bold'
                        : 'bg-surface-subtle/80 border border-border text-text-secondary hover:text-text-primary hover:bg-surface-hover/80'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Content Area */}
        {loading ? (
          /* Loading Skeletons */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="rounded-3xl border border-border bg-surface overflow-hidden space-y-3 animate-pulse"
              >
                <div className="aspect-video bg-surface-hover" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-surface-hover rounded-md w-3/4" />
                  <div className="h-3 bg-surface-hover rounded-md w-full" />
                  <div className="h-3 bg-surface-hover rounded-md w-1/2 pt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="p-8 rounded-3xl border border-rose-500/20 bg-rose-500/5 text-center space-y-3 max-w-lg mx-auto">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <h3 className="text-base font-bold text-text-primary">Unable to load videos</h3>
            <p className="text-xs text-text-secondary">{error}</p>
            <button
              onClick={fetchVideos}
              className="px-5 py-2.5 rounded-2xl text-xs font-bold bg-primary text-white hover:bg-primary-hover shadow-sm transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : filteredVideos.length === 0 ? (
          /* Empty State */
          <div className="p-12 rounded-3xl border border-border bg-surface text-center space-y-4 max-w-md mx-auto shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-surface-hover flex items-center justify-center mx-auto text-text-muted">
              <Youtube className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">No videos found</h3>
            <p className="text-xs text-text-secondary">
              No matching videos for &ldquo;{searchQuery}&rdquo;. Try another search term or reset your tag filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedTag('All');
              }}
              className="px-4 py-2 rounded-2xl text-xs font-semibold bg-surface-hover border border-border text-text-primary hover:bg-surface-subtle"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          /* Videos Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => {
              const formattedDate = new Date(video.publishedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              return (
                <div
                  key={video.id}
                  onClick={() => setSelectedVideo(video)}
                  className="group cursor-pointer rounded-3xl border border-border/80 bg-surface overflow-hidden shadow-xs hover:shadow-2xl hover:border-primary/50 transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-black/90 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                    />

                    {/* Play Overlay */}
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 transform scale-90 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                        <Play className="w-6 h-6 fill-white translate-x-0.5" />
                      </div>
                    </div>

                    {/* Duration */}
                    {video.duration && (
                      <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-black/80 text-white text-[11px] font-bold tracking-wider backdrop-blur-md border border-white/10">
                        {video.duration}
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-text-primary line-clamp-2 group-hover:text-primary transition-colors leading-snug">
                        {video.title}
                      </h3>
                      <p className="text-xs text-text-secondary line-clamp-2 mt-2 leading-relaxed">
                        {video.description}
                      </p>
                    </div>

                    {/* Footer */}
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
        )}
      </div>

      {/* Video Modal Player */}
      <VideoModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
}
