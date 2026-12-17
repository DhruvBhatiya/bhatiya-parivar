'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  Image as ImageIcon,
  Video,
  Edit2,
  Trash2,
  ExternalLink,
  Plus,
  Search,
  Cloud,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { EventItem } from '@/types';
import { useToast } from '@/components/Toast';
import { BlurFade } from '@/components/magicui/blur-fade';
import { MagicCard } from '@/components/magicui/magic-card';
import { ShimmerButton } from '@/components/magicui/shimmer-button';

interface ManageEventsTabProps {
  events: EventItem[];
  onEditEvent: (event: EventItem) => void;
  onRefresh: () => void;
  onCreateNew: () => void;
}

export default function ManageEventsTab({
  events,
  onEditEvent,
  onRefresh,
  onCreateNew,
}: ManageEventsTabProps) {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = events.filter((ev) => {
    return (
      !searchQuery.trim() ||
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.location && ev.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
      ev.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleDelete = async (slug: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? This will also carefully clean up associated Google Drive event media.`)) {
      return;
    }

    setDeletingId(slug);
    try {
      const res = await fetch(`/api/events/${slug}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast(`Event "${title}" deleted successfully`, 'success');
        onRefresh();
      } else {
        showToast(data.error || 'Failed to delete event', 'error');
      }
    } catch {
      showToast('Network error while deleting event', 'error');
    } finally {
      setDeletingId(null);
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
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-border bg-surface shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
            <Calendar className="w-4 h-4" />
            <span>Event Management Portal</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-text-primary">
            All Events & Sammelan ({events.length})
          </h2>
          <p className="text-xs text-text-secondary">
            Manage your community celebrations, photo albums, videos, and separate Google Drive event folders.
          </p>
        </div>

        <ShimmerButton
          type="button"
          onClick={onCreateNew}
          className="gap-2 px-4 py-2.5 text-xs font-bold shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Event</span>
        </ShimmerButton>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter events by title, location, or slug..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-border bg-surface text-xs sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
        />
      </div>

      {/* Events List */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((event, idx) => {
            const photoCount =
              event.photoCount !== undefined
                ? event.photoCount
                : (event.media?.filter((m) => m.mediaType === 'IMAGE').length || 0);

            const videoCount =
              event.videoCount !== undefined
                ? event.videoCount
                : (event.media?.filter((m) => m.mediaType === 'VIDEO').length || 0);

            return (
              <BlurFade key={event.id} delay={0.03 * Math.min(idx, 8)} inView>
                <MagicCard className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-start sm:items-center gap-4">
                  {/* Thumbnail */}
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-surface-subtle shrink-0 border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={event.coverImage || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=300&q=80'}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          event.status === 'published'
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                        }`}
                      >
                        {event.status === 'published' ? 'Published' : 'Draft'}
                      </span>

                      {event.category && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                          {event.category}
                        </span>
                      )}

                      {event.googleDriveFolderId && (
                        <span
                          className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-600 border border-blue-500/20"
                          title={`Google Drive Folder: ${event.googleDriveFolderId}`}
                        >
                          <Cloud className="w-3 h-3 text-blue-500" />
                          <span>Separate Drive Folder Linked</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-text-primary leading-snug">
                      {event.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-primary" />
                        <span>{formatDate(event.eventDate)}</span>
                      </div>

                      {event.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          <span className="truncate max-w-xs">{event.location}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-3 text-text-muted">
                        <span className="flex items-center gap-1">
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>{photoCount} Photos</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Video className="w-3.5 h-3.5" />
                          <span>{videoCount} Videos</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-border">
                  <Link
                    href={`/events/${event.slug}`}
                    target="_blank"
                    className="p-2.5 rounded-xl border border-border bg-surface-subtle hover:bg-surface text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1.5 text-xs font-semibold"
                    title="View public event page"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="hidden sm:inline">View</span>
                  </Link>

                  <button
                    onClick={() => onEditEvent(event)}
                    className="p-2.5 rounded-xl border border-border bg-surface-subtle hover:bg-surface text-primary hover:text-primary-hover transition-colors flex items-center gap-1.5 text-xs font-semibold"
                    title="Edit event details & media"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => handleDelete(event.slug, event.title)}
                    disabled={deletingId === event.slug}
                    className="p-2.5 rounded-xl border border-rose-500/20 text-rose-600 bg-rose-500/5 hover:bg-rose-500/10 transition-colors flex items-center gap-1.5 text-xs font-semibold disabled:opacity-50"
                    title="Delete event"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                  </div>
                </div>
                </MagicCard>
              </BlurFade>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center rounded-3xl border border-dashed border-border bg-surface space-y-3">
          <Calendar className="w-10 h-10 text-text-muted mx-auto" />
          <h3 className="text-base font-bold text-text-primary">No events found</h3>
          <p className="text-xs text-text-secondary max-w-sm mx-auto">
            {searchQuery
              ? 'No events match your search term. Clear your query to see all events.'
              : 'You have not added any events yet. Click below to create your first event!'}
          </p>
          {!searchQuery && (
            <button
              onClick={onCreateNew}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-sm"
            >
              Create First Event
            </button>
          )}
        </div>
      )}
    </div>
  );
}

