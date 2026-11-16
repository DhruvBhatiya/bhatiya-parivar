'use client';

import React, { useState, useRef } from 'react';
import {
  Calendar,
  MapPin,
  Upload,
  X,
  Plus,
  Video,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Cloud,
  Sparkles
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import { EventItem } from '@/types';
import { compressImage } from '@/lib/image-compression';

interface CreateEventFormProps {
  isDriveConnected: boolean;
  onSuccess: () => void;
}

export default function CreateEventForm({ isDriveConnected, onSuccess }: CreateEventFormProps) {
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('Cultural');
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [description, setDescription] = useState('');

  // Cover Image
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  // Multiple Gallery Images
  const [galleryImages, setGalleryImages] = useState<Array<{ file: File; preview: string; name: string; size: string }>>([]);

  // Videos
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [videoTitleInput, setVideoTitleInput] = useState('');
  const [videosList, setVideosList] = useState<Array<{ title: string; url: string }>>([]);

  // Uploading state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Auto-generate slug from title unless manually edited
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (!isSlugManual) {
      const generatedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setSlug(generatedSlug);
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsSlugManual(true);
    setSlug(
      e.target.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
    );
  };

  // Handle Cover Select
  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      showToast('Cover image exceeds 25MB limit.', 'warning');
      return;
    }

    setCoverFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle Multiple Gallery Images Select with optimization
  const handleGallerySelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newItems: Array<{ file: File; preview: string; name: string; size: string }> = [];

    for (const file of files) {
      if (file.size > 25 * 1024 * 1024) {
        showToast(`Skipped ${file.name}: file exceeds 25MB limit.`, 'warning');
        continue;
      }

      try {
        // Compress large photos to keep uploads smooth
        const compressed = await compressImage(file, {
          maxDimension: 2048,
          quality: 0.85,
          skipIfSmallerThanBytes: 400 * 1024,
        });

        newItems.push({
          file: compressed.file,
          preview: compressed.previewUrl,
          name: file.name,
          size: compressed.compressedSizeFormatted,
        });
      } catch {
        // Fallback
        const reader = new FileReader();
        const previewPromise = new Promise<string>((resolve) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        const previewUrl = await previewPromise;
        newItems.push({
          file,
          preview: previewUrl,
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        });
      }
    }

    setGalleryImages((prev) => [...prev, ...newItems]);
    if (galleryInputRef.current) galleryInputRef.current.value = '';
    showToast(`Added ${newItems.length} photo(s) to upload batch`, 'info');
  };

  const removeGalleryImage = (index: number) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Video Management
  const addVideoItem = () => {
    if (!videoUrlInput.trim()) {
      showToast('Please enter a YouTube video URL.', 'warning');
      return;
    }

    setVideosList((prev) => [
      ...prev,
      {
        url: videoUrlInput.trim(),
        title: videoTitleInput.trim() || 'Event Video Highlight',
      },
    ]);
    setVideoUrlInput('');
    setVideoTitleInput('');
  };

  const removeVideoItem = (index: number) => {
    setVideosList((prev) => prev.filter((_, i) => i !== index));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!title.trim()) {
      showToast('Please enter an event title.', 'warning');
      return;
    }

    if (!eventDate) {
      showToast('Please specify the event date.', 'warning');
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(15);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('slug', slug.trim());
      formData.append('eventDate', eventDate);
      formData.append('location', location.trim());
      formData.append('category', category);
      formData.append('status', status);
      formData.append('description', description.trim());

      if (coverFile) {
        formData.append('coverImage', coverFile);
      }

      // Append multiple gallery images
      for (const item of galleryImages) {
        formData.append('images', item.file);
      }

      // Append videos JSON
      if (videosList.length > 0) {
        formData.append('videos', JSON.stringify(videosList));
      }

      const progressTimer = setInterval(() => {
        setUploadProgress((p) => (p < 85 ? p + 10 : p));
      }, 350);

      const res = await fetch('/api/events', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);
      setUploadProgress(100);

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create event');
      }

      showToast(
        data.message || `Event "${title}" and dedicated Google Drive folder created successfully!`,
        'success'
      );

      // Reset form
      setTitle('');
      setSlug('');
      setIsSlugManual(false);
      setEventDate('');
      setLocation('');
      setDescription('');
      setCoverFile(null);
      setCoverPreview(null);
      setGalleryImages([]);
      setVideosList([]);

      onSuccess();
    } catch (err: any) {
      showToast(err.message || 'Error creating event.', 'error');
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-md space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider">
          <Calendar className="w-4 h-4" />
          <span>New Event Registration & Automatic Drive Folder</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-text-primary">
          Create Bhatiya Parivar Event
        </h2>
        <p className="text-xs text-text-secondary">
          Creating an event automatically creates a separate, dedicated folder in Google Drive for all high-resolution photos and media.
        </p>
      </div>

      {/* Drive Status Alert */}
      {isDriveConnected ? (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-xs text-emerald-700 dark:text-emerald-400">
          <Cloud className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>
            <strong>Google Drive Cloud Storage Active:</strong> A separate event folder (e.g. <em>Bhatiya Parivar - {title || 'Event Name'}</em>) will be automatically created to store all gallery uploads.
          </span>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3 text-xs text-amber-700 dark:text-amber-400">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            Google Drive is not yet linked. You can still create events with URLs, and connect Google Drive in Settings anytime.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-text-secondary">
              Event Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Bhatiya Parivar Annual Sneh Milan & Sammelan 2026"
              value={title}
              onChange={handleTitleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary">
              Event URL Slug (Unique SEO Identifier)
            </label>
            <input
              type="text"
              placeholder="auto-generated-from-title"
              value={slug}
              onChange={handleSlugChange}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary font-mono text-xs"
            />
            <span className="text-[10px] text-text-muted">
              Live link: /events/{slug || 'your-event-slug'}
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary">
              Event Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary">
              Location / Venue
            </label>
            <input
              type="text"
              placeholder="e.g. Bhatiya Community Hall, Rajkot, Gujarat"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              >
                <option value="Sammelan">Sammelan</option>
                <option value="Festival">Festival (Navratri/Diwali)</option>
                <option value="Cultural">Cultural</option>
                <option value="Youth & Sports">Youth & Sports</option>
                <option value="Vandana">Puja / Vandana</option>
                <option value="General">General</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              >
                <option value="published">Published (Visible to public)</option>
                <option value="draft">Draft (Admin preview only)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-text-secondary">
              Event Description & Program Details
            </label>
            <textarea
              rows={4}
              placeholder="Describe the occasion, program schedule, chief guests, highlights, and community participation..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none"
            />
          </div>
        </div>

        {/* Cover Image Section */}
        <div className="p-5 rounded-2xl border border-border bg-surface-subtle space-y-3">
          <label className="text-xs font-bold text-text-primary flex items-center justify-between">
            <span>Event Cover Image (Banner)</span>
            {coverFile && (
              <button
                type="button"
                onClick={() => {
                  setCoverFile(null);
                  setCoverPreview(null);
                  if (coverInputRef.current) coverInputRef.current.value = '';
                }}
                className="text-xs text-rose-500 hover:underline flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove Cover</span>
              </button>
            )}
          </label>

          <input
            type="file"
            ref={coverInputRef}
            accept="image/*"
            onChange={handleCoverSelect}
            className="hidden"
          />

          {coverPreview ? (
            <div className="relative aspect-21/9 rounded-xl overflow-hidden border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverPreview} alt="Cover Preview" className="w-full h-full object-cover" />
              <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-medium">
                {coverFile?.name}
              </div>
            </div>
          ) : (
            <div
              onClick={() => coverInputRef.current?.click()}
              className="border-2 border-dashed border-border hover:border-primary/50 bg-surface rounded-xl p-6 text-center cursor-pointer transition-colors space-y-2"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div className="text-xs font-semibold text-text-primary">
                Click to select high-resolution Event Cover Banner
              </div>
              <div className="text-[11px] text-text-muted">
                JPG, PNG, WEBP up to 25MB (Auto-optimized)
              </div>
            </div>
          )}
        </div>

        {/* Multiple Photo Gallery Upload Section */}
        <div className="p-5 rounded-2xl border border-border bg-surface-subtle space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-text-primary flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-primary" />
                <span>Multiple Photo Gallery Upload ({galleryImages.length} selected)</span>
              </h3>
              <p className="text-[11px] text-text-muted">
                Select multiple photos at once. They will be uploaded directly into this event&apos;s separate Google Drive folder.
              </p>
            </div>

            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary-hover shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Images</span>
            </button>
          </div>

          <input
            type="file"
            ref={galleryInputRef}
            multiple
            accept="image/*"
            onChange={handleGallerySelect}
            className="hidden"
          />

          {galleryImages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 max-h-72 overflow-y-auto p-1 border border-border/50 rounded-xl bg-surface">
              {galleryImages.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-border group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.preview} alt={img.name} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(idx)}
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 hover:bg-rose-600 text-white transition-colors"
                    aria-label="Remove image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <div className="absolute bottom-0 inset-x-0 p-1 bg-black/60 text-white text-[9px] truncate text-center">
                    {img.size}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              onClick={() => galleryInputRef.current?.click()}
              className="border-2 border-dashed border-border hover:border-primary/50 bg-surface rounded-xl p-8 text-center cursor-pointer transition-colors space-y-2"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-xs font-semibold text-text-primary">
                Select Multiple Event Photos
              </div>
              <div className="text-[11px] text-text-muted">
                You can select dozens of celebration photos at once
              </div>
            </div>
          )}
        </div>

        {/* Video URLs Section */}
        <div className="p-5 rounded-2xl border border-border bg-surface-subtle space-y-4">
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-text-primary flex items-center gap-2">
              <Video className="w-4 h-4 text-rose-600" />
              <span>Event Video Links & YouTube Highlights ({videosList.length})</span>
            </h3>
            <p className="text-[11px] text-text-muted">
              Add YouTube video URLs or video embeds to showcase dances, speeches, and ceremonies.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder="Video Title (e.g. Ras-Garba Highlight)"
              value={videoTitleInput}
              onChange={(e) => setVideoTitleInput(e.target.value)}
              className="sm:w-1/3 px-3 py-2 rounded-xl border border-border bg-surface text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={videoUrlInput}
              onChange={(e) => setVideoUrlInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <button
              type="button"
              onClick={addVideoItem}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-surface border border-border hover:bg-surface-hover text-text-primary transition-colors shrink-0"
            >
              Add Video
            </button>
          </div>

          {videosList.length > 0 && (
            <div className="space-y-2 pt-1">
              {videosList.map((vid, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-border bg-surface text-xs"
                >
                  <div className="flex items-center gap-2 overflow-hidden pr-2">
                    <Video className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span className="font-semibold text-text-primary truncate">{vid.title}:</span>
                    <span className="text-text-muted truncate">{vid.url}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVideoItem(idx)}
                    className="p-1 rounded-md text-text-muted hover:text-rose-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Progress Bar during upload */}
        {isSubmitting && (
          <div className="space-y-1.5 p-4 rounded-2xl bg-primary/5 border border-primary/20">
            <div className="flex items-center justify-between text-xs font-semibold text-primary">
              <span className="flex items-center gap-1.5">
                <Cloud className="w-4 h-4 animate-bounce" />
                <span>Creating Google Drive Event Folder & Uploading Photos...</span>
              </span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-border overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-white bg-primary hover:bg-primary-hover shadow-lg shadow-primary/25 transition-all hover:scale-102 active:scale-98 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Processing Upload...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Publish Event & Sync to Drive</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

