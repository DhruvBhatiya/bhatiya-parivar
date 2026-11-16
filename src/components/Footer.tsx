'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Heart, Calendar, Video, Image as ImageIcon, Shield, ExternalLink } from 'lucide-react';
import { Youtube, Github, Instagram } from './BrandIcons';
import BhatiyaLogo from './BhatiyaLogo';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface/80 mt-auto transition-colors relative overflow-hidden">
      {/* Subtle background ambient glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-28 bg-gradient-to-t from-primary/5 via-accent/3 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <BhatiyaLogo size="lg" variant="full" />
            <p className="text-sm text-text-secondary max-w-md leading-relaxed pt-1">
              Official community platform of <strong>Bhatiya Parivar</strong>. Preserving our rich Gujarati traditions, celebrating our annual sammelan, honoring achievements, and uniting families across the globe.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl border border-border bg-surface shadow-xs flex items-center justify-center text-text-secondary hover:text-rose-600 hover:border-rose-500/40 hover:bg-rose-500/10 hover:scale-105 active:scale-95 transition-all duration-200"
                aria-label="YouTube Channel"
              >
                <Youtube className="w-4 h-4 fill-current" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl border border-border bg-surface shadow-xs flex items-center justify-center text-text-secondary hover:text-pink-500 hover:border-pink-500/40 hover:bg-pink-500/10 hover:scale-105 active:scale-95 transition-all duration-200"
                aria-label="Instagram Community"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="mailto:contact@bhatiyaparivar.com"
                className="w-10 h-10 rounded-xl border border-border bg-surface shadow-xs flex items-center justify-center text-text-secondary hover:text-primary hover:border-primary/40 hover:bg-primary/10 hover:scale-105 active:scale-95 transition-all duration-200"
                aria-label="Email Community Committee"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary mb-4 flex items-center gap-1.5">
              <span>Explore Community</span>
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-border group-hover:bg-primary transition-colors" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link href="/yuva-committee" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="font-semibold text-text-primary group-hover:text-primary">Yuva Committee</span>
                </Link>
              </li>
              <li>
                <Link href="/members" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-border group-hover:bg-primary transition-colors" />
                  <span>Members Directory</span>
                </Link>
              </li>
              <li>
                <Link href="/contributions" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-border group-hover:bg-primary transition-colors" />
                  <span>₹50 Contributions</span>
                </Link>
              </li>
              <li>
                <Link href="/events" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-2 group">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  <span className="font-semibold text-text-primary group-hover:text-primary transition-colors">Events & Sammelan</span>
                </Link>
              </li>
              <li>
                <Link href="/videos" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-2 group">
                  <Video className="w-3.5 h-3.5 text-text-muted group-hover:text-primary transition-colors" />
                  <span>Cultural Videos</span>
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-2 group">
                  <ImageIcon className="w-3.5 h-3.5 text-text-muted group-hover:text-primary transition-colors" />
                  <span>Photo Gallery</span>
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-text-secondary hover:text-primary transition-colors flex items-center gap-2 group">
                  <Shield className="w-3.5 h-3.5 text-text-muted group-hover:text-primary transition-colors" />
                  <span>Admin Studio</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Google Drive & Cloud Archive Status */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary mb-4">
              Digital Media Archive
            </h4>
            <div className="p-4 rounded-2xl border border-border bg-surface/90 shadow-xs space-y-3 relative overflow-hidden group hover:border-primary/40 transition-colors">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-semibold text-text-primary">Google Drive Cloud Storage</span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Dedicated high-resolution photo archives and automatic event folder synchronization powered by Google Drive API.
              </p>
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-hover group-hover:translate-x-0.5 transition-transform"
              >
                <span>Browse Event Galleries</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-10 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>© 2026 Bhatiya Parivar. All rights reserved. Ekta • Sanskruti • Gaurav.</p>
          <div className="flex items-center gap-1">
            <span>Powered with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline mx-0.5" />
            <span>Next.js App Router, Tailwind CSS & Google Drive API</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
