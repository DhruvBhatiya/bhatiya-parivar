'use client';

import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Calendar, Tag, ExternalLink, Download } from 'lucide-react';
import { Photo } from '@/types';

interface PhotoLightboxProps {
  photo: Photo | null;
  photos?: Photo[];
  onClose: () => void;
  onNavigate?: (photo: Photo) => void;
}

export default function PhotoLightbox({ photo, photos = [], onClose, onNavigate }: PhotoLightboxProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (!photo || photos.length <= 1) return;

      const currentIndex = photos.findIndex((p) => p.id === photo.id);
      if (e.key === 'ArrowRight' && currentIndex < photos.length - 1) {
        onNavigate?.(photos[currentIndex + 1]);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onNavigate?.(photos[currentIndex - 1]);
      }
    };

    if (photo) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [photo, photos, onClose, onNavigate]);

  if (!photo) return null;

  const currentIndex = photos.findIndex((p) => p.id === photo.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < photos.length - 1;

  const formattedDate = new Date(photo.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/90 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Navigation Buttons */}
      {hasPrev && (
        <button
          onClick={() => onNavigate?.(photos[currentIndex - 1])}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-surface/70 hover:bg-surface text-text-primary border border-border shadow-lg transition-transform hover:scale-110 active:scale-95 hidden sm:flex items-center justify-center"
          aria-label="Previous photo"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {hasNext && (
        <button
          onClick={() => onNavigate?.(photos[currentIndex + 1])}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-surface/70 hover:bg-surface text-text-primary border border-border shadow-lg transition-transform hover:scale-110 active:scale-95 hidden sm:flex items-center justify-center"
          aria-label="Next photo"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-surface/80 hover:bg-surface text-text-primary border border-border shadow-lg transition-transform hover:scale-105"
        aria-label="Close lightbox"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Main Container */}
      <div className="relative max-w-5xl w-full max-h-[92vh] flex flex-col bg-surface border border-border/80 rounded-3xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Photo Viewport */}
        <div className="relative flex-1 bg-black/95 flex items-center justify-center min-h-[300px] max-h-[68vh] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt={photo.title}
            className="w-full h-full max-h-[68vh] object-contain transition-all"
            referrerPolicy="no-referrer"
            onError={(e) => {
              if (photo.driveFileId && e.currentTarget.src !== `/api/drive/file/${photo.driveFileId}`) {
                e.currentTarget.src = `/api/drive/file/${photo.driveFileId}`;
              }
            }}
          />
        </div>

        {/* Info Footer */}
        <div className="p-5 sm:p-6 bg-surface border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                {photo.category}
              </span>
              <span className="text-xs text-text-muted flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formattedDate}
              </span>
              {photo.fileSize && (
                <span className="text-xs text-text-muted">• {photo.fileSize}</span>
              )}
            </div>
            <h3 className="text-lg font-bold text-text-primary">
              {photo.title}
            </h3>
            {photo.description && (
              <p className="text-sm text-text-secondary leading-snug">
                {photo.description}
              </p>
            )}
            {photo.tags && photo.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <Tag className="w-3 h-3 text-text-muted" />
                {photo.tags.map((tag, idx) => (
                  <span key={idx} className="text-xs text-text-muted">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <a
              href={photo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-surface-hover hover:bg-surface border border-border text-text-primary transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Full Size</span>
            </a>
            <a
              href={photo.url}
              download={photo.title || 'photo'}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary-hover shadow-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
