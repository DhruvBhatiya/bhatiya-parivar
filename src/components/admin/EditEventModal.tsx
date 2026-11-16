'use client';

import React, { useState, useRef } from 'react';
import {
  X,
  Calendar,
  MapPin,
  Upload,
  Plus,
  Trash2,
  Video,
  Image as ImageIcon,
  CheckCircle2,
  Cloud,
  ExternalLink
} from 'lucide-react';
import { EventItem, EventMedia } from '@/types';
import { useToast } from '@/components/Toast';
import { compressImage } from '@/lib/image-compression';

interface EditEventModalProps {
  event: EventItem;
  onClose: () => void;
  onUpdated: () => void;
}

export default function EditEventModal({ event, onClose, onUpdated }: EditEventModalProps) {
  const { showToast } = useToast();

  // Form Fields
  const [title, setTitle] = useState(event.title);
  const [slug, setSlug] = useState(event.slug);
  const [eventDate, setEventDate] = useState(event.eventDate || '');
  const [location, setLocation] = useState(event.location || '');
  const [category, setCategory] = useState(event.category || 'Cultural');
  const [status, setStatus] = useState<'published' | 'draft'>(event.status || 'published');
  const [description, setDescription] = useState(event.description || '');
  const [coverImage, setCoverImage] = useState(event.coverImage || '');

  // Media items list
  const [mediaList, setMediaList] = useState<EventMedia[]>(event.media || []);
  const [isSaving, setIsSaving] = useState(false);

  // New media upload state
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [mediaProgress, setMediaProgress] = useState(0);

  // Video addition state
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoTitle, setNewVideoTitle] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const photos = mediaList.filter((m) => m.mediaType === 'IMAGE');
  const videos = mediaList.filter((m) => m.mediaType === 'VIDEO');

  // Handle Save Event Metadata Changes
  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (!title.trim()) {
      showToast('Event title is required', 'warning');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch(`/api/events/${event.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim(),
          eventDate,
          location: location.trim(),
          category,
          status,
          description: description.trim(),
          coverImage,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update event');
      }

      showToast('Event details updated successfully!', 'success');
      onUpdated();
      onClose();
    } catch (err: any) {
      showToast(err.message || 'Error updating event', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Upload Additional Images directly to this event's Google Drive folder
  const handleAddPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploadingMedia(true);
    setMediaProgress(20);

    try {
      const formData = new FormData();
      formData.append('mediaType', 'IMAGE');

      for (const file of files) {
        if (file.size > 25 * 1024 * 1024) {
          showToast(`Skipped ${file.name}: exceeds 25MB`, 'warning');
          continue;
        }

        try {
          const compressed = await compressImage(file, {
            maxDimension: 2048,
            quality: 0.85,
            skipIfSmallerThanBytes: 400 * 1024,
          });
          formData.append('images', compressed.file);
        } catch {
          formData.append('images', file);
        }
      }

      const progressTimer = setInterval(() => {
        setMediaProgress((p) => (p < 85 ? p + 15 : p));
      }, 300);

      const res = await fetch(`/api/events/${event.slug}/media`, {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);
      setMediaProgress(100);

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to upload additional photos');
      }

      showToast(data.message || 'Photos uploaded to event folder!', 'success');
      if (data.media) {
        setMediaList((prev) => [...prev, ...data.media]);
      }

      onUpdated();
    } catch (err: any) {
      showToast(err.message || 'Error uploading photos', 'error');
    } finally {
      setIsUploadingMedia(false);
      setMediaProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Add a new video to this event
  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideoUrl.trim()) {
      showToast('Please enter a video URL', 'warning');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('mediaType', 'VIDEO');
      formData.append('videoUrl', newVideoUrl.trim());
      formData.append('title', newVideoTitle.trim() || 'Event Video Highlight');

      const res = await fetch(`/api/events/${event.slug}/media`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to add video');
      }

      showToast('Video added to event!', 'success');
      if (data.media) {
        setMediaList((prev) => [...prev, ...data.media]);
      }
      setNewVideoUrl('');
      setNewVideoTitle('');
      onUpdated();
    } catch (err: any) {
      showToast(err.message || 'Error adding video', 'error');
    }
  };

  // Remove individual media item
  const handleDeleteMedia = async (mediaId: string) => {
    if (!confirm('Remove this media item from this event?')) return;

    try {
      const res = await fetch(`/api/events/${event.slug}/media/${mediaId}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast('Media removed', 'success');
        setMediaList((prev) => prev.filter((m) => m.id !== mediaId));
        onUpdated();
      } else {
        showToast(data.error || 'Failed to delete media', 'error');
      }
    } catch {
      showToast('Network error removing media', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl my-8 p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary uppercase tracking-wider">
                Event Editor
              </span>
              {event.googleDriveFolderId && (
                <span className="flex items-center gap-1 text-[11px] text-blue-600 bg-blue-500/10 px-2 py-0.5 rounded-full font-medium">
                  <Cloud className="w-3 h-3 text-blue-500" />
                  <span>Drive Folder Attached</span>
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-text-primary truncate max-w-lg">
              Edit: {event.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface-subtle transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSaveMetadata} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-text-secondary">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs font-mono text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Event Date</label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-secondary">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
                >
                  <option value="Sammelan">Sammelan</option>
                  <option value="Festival">Festival</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Youth & Sports">Youth & Sports</option>
                  <option value="Vandana">Puja / Vandana</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-secondary">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-text-secondary">Cover Image URL</label>
              <input
                type="text"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
                placeholder="https://... or /api/drive/file/..."
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-text-secondary">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary resize-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-border bg-surface text-text-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-hover shadow-sm"
            >
              {isSaving ? 'Saving...' : 'Save Event Details'}
            </button>
          </div>
        </form>

        {/* Existing Photos Gallery & Uploader */}
        <div className="p-5 rounded-2xl border border-border bg-surface-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-text-primary flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-primary" />
                <span>Gallery Photos ({photos.length})</span>
              </h3>
              <p className="text-[11px] text-text-muted">
                Add more photos to this event&apos;s Google Drive folder or delete unwanted ones.
              </p>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingMedia}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary-hover shadow-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload More Photos</span>
            </button>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            multiple
            accept="image/*"
            onChange={handleAddPhotos}
            className="hidden"
          />

          {isUploadingMedia && (
            <div className="space-y-1 p-3 rounded-xl bg-primary/10 border border-primary/20">
              <div className="flex items-center justify-between text-xs font-semibold text-primary">
                <span>Uploading photos to Drive...</span>
                <span>{mediaProgress}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-border overflow-hidden">
                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${mediaProgress}%` }} />
              </div>
            </div>
          )}

          {photos.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3 max-h-56 overflow-y-auto p-1 rounded-xl bg-surface border border-border">
              {photos.map((photo) => (
                <div key={photo.id} className="relative aspect-square rounded-xl overflow-hidden border border-border group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.mediaUrl} alt={photo.fileName} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleDeleteMedia(photo.id)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-black/70 hover:bg-rose-600 text-white transition-colors opacity-0 group-hover:opacity-100"
                    title="Remove from event"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-xs text-text-muted">
              No gallery images uploaded yet for this event.
            </div>
          )}
        </div>

        {/* Existing Videos & Add Video */}
        <div className="p-5 rounded-2xl border border-border bg-surface-subtle space-y-4">
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-text-primary flex items-center gap-2">
              <Video className="w-4 h-4 text-rose-600" />
              <span>Event Videos ({videos.length})</span>
            </h3>
          </div>

          <form onSubmit={handleAddVideo} className="flex gap-2">
            <input
              type="text"
              placeholder="Video Title"
              value={newVideoTitle}
              onChange={(e) => setNewVideoTitle(e.target.value)}
              className="w-1/3 px-3 py-1.5 rounded-xl border border-border bg-surface text-xs"
            />
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={newVideoUrl}
              onChange={(e) => setNewVideoUrl(e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-xl border border-border bg-surface text-xs"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-surface border border-border hover:bg-surface-hover text-text-primary"
            >
              Add Video
            </button>
          </form>

          {videos.length > 0 && (
            <div className="space-y-2">
              {videos.map((vid) => (
                <div
                  key={vid.id}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-border bg-surface text-xs"
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <Video className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span className="font-semibold">{vid.title}:</span>
                    <span className="text-text-muted truncate">{vid.mediaUrl}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteMedia(vid.id)}
                    className="p-1 rounded text-text-muted hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

