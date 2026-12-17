'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, Heart, Calendar, ExternalLink } from 'lucide-react';
import { Youtube, Github, Instagram } from './BrandIcons';
import BhatiyaLogo from './BhatiyaLogo';
import { DotPattern } from './magicui/dot-pattern';
import { BorderBeam } from './magicui/border-beam';

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="border-t border-[#D4A84F]/30 bg-[#142B4A] text-white mt-auto transition-colors relative overflow-hidden">
      <DotPattern className="opacity-15 text-[#D4A84F] [mask-image:radial-gradient(600px_circle_at_center,white,transparent)]" />
      {/* Subtle background ambient glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-28 bg-gradient-to-t from-[#D4A84F]/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="inline-block p-2 rounded-2xl bg-white/95 shadow-sm">
              <BhatiyaLogo size="lg" variant="full" />
            </div>
            <p className="text-sm text-slate-200 max-w-md leading-relaxed pt-1">
              Official community platform of <strong className="text-[#D4A84F]">Bhatiya Parivar</strong>. Preserving our rich Gujarati traditions, celebrating our annual sammelan, honoring achievements, and uniting families across the globe.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 shadow-xs flex items-center justify-center text-slate-200 hover:text-[#D4A84F] hover:border-[#D4A84F]/50 hover:bg-white/10 hover:scale-105 active:scale-95 transition-all duration-200"
                aria-label="YouTube Channel"
              >
                <Youtube className="w-4 h-4 fill-current" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 shadow-xs flex items-center justify-center text-slate-200 hover:text-[#D4A84F] hover:border-[#D4A84F]/50 hover:bg-white/10 hover:scale-105 active:scale-95 transition-all duration-200"
                aria-label="Instagram Community"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="mailto:contact@bhatiyaparivar.com"
                className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 shadow-xs flex items-center justify-center text-slate-200 hover:text-[#D4A84F] hover:border-[#D4A84F]/50 hover:bg-white/10 hover:scale-105 active:scale-95 transition-all duration-200"
                aria-label="Email Community Committee"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#D4A84F] mb-4 flex items-center gap-1.5">
              <span>Explore Community</span>
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-slate-200 hover:text-[#D4A84F] transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-[#D4A84F] transition-colors" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link href="/#about" className="text-slate-200 hover:text-[#D4A84F] transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-[#D4A84F] transition-colors" />
                  <span>About Bhatiya Parivar</span>
                </Link>
              </li>
              <li>
                <Link href="/families" className="text-slate-200 hover:text-[#D4A84F] transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-[#D4A84F] transition-colors" />
                  <span>Family Directory</span>
                </Link>
              </li>
              <li>
                <Link href="/yuva-committee" className="text-slate-200 hover:text-[#D4A84F] transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4A84F]" />
                  <span className="font-semibold text-white group-hover:text-[#D4A84F]">Yuva Committee</span>
                </Link>
              </li>
              <li>
                <Link href="/members" className="text-slate-200 hover:text-[#D4A84F] transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-[#D4A84F] transition-colors" />
                  <span>Members Directory</span>
                </Link>
              </li>
              <li>
                <Link href="/events" className="text-slate-200 hover:text-[#D4A84F] transition-colors flex items-center gap-2 group">
                  <Calendar className="w-3.5 h-3.5 text-[#D4A84F]" />
                  <span className="font-semibold text-white group-hover:text-[#D4A84F] transition-colors">Events & Sammelan</span>
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="text-slate-200 hover:text-[#D4A84F] transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4A84F]" />
                  <span className="font-semibold text-white group-hover:text-[#D4A84F] transition-colors">Career &amp; Job Opportunities</span>
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-slate-200 hover:text-[#D4A84F] transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-[#D4A84F] transition-colors" />
                  <span>Photo Gallery</span>
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="text-slate-200 hover:text-[#D4A84F] transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-[#D4A84F] transition-colors" />
                  <span>Contact Us</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Google Drive & Cloud Archive Status */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#D4A84F] mb-4">
              Digital Media Archive
            </h4>
            <div className="p-4 rounded-2xl border border-white/15 bg-[#1D3B61]/70 shadow-xs space-y-3 relative overflow-hidden group hover:border-[#D4A84F]/50 transition-colors">
              <BorderBeam size={100} duration={8} colorFrom="#D4A84F" colorTo="#FFFFFF" />
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2E7D5B] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2E7D5B]"></span>
                </span>
                <span className="text-xs font-semibold text-white">Google Drive Cloud Storage</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Dedicated high-resolution photo archives and automatic event folder synchronization powered by Google Drive API.
              </p>
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4A84F] hover:text-white group-hover:translate-x-0.5 transition-transform"
              >
                <span>Browse Event Galleries</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-10 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <p>© 2026 Bhatiya Parivar. All rights reserved. Ekta • Sanskruti • Gaurav.</p>
          <div className="flex items-center gap-1">
            <span>Powered with</span>
            <Heart className="w-3.5 h-3.5 text-[#D4A84F] fill-[#D4A84F] inline mx-0.5" />
            <span>Next.js App Router, Tailwind CSS & Google Drive API</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
