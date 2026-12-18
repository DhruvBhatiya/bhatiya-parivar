'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Locale } from '@/i18n/config';

const LANGUAGE_OPTIONS: Array<{ code: Locale; label: string; short: string }> = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'gu', label: 'ગુજરાતી', short: 'ગુજ' },
];

export default function LanguageSwitcher() {
  const { locale, setLocale, messages } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const current =
    LANGUAGE_OPTIONS.find((opt) => opt.code === locale) || LANGUAGE_OPTIONS[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={messages.common.switchLanguage}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#EAEAEA] hover:border-[#D4A84F] hover:bg-[#FAF8F2] transition-colors cursor-pointer whitespace-nowrap"
      >
        <Globe className="w-3.5 h-3.5 text-[#D4A84F] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{current.label}</span>
        <span className="sm:hidden">{current.short}</span>
        <ChevronDown
          className={`w-3 h-3 text-[#64748B] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={messages.common.language}
          className="absolute right-0 mt-2 w-40 rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] shadow-lg p-1.5 z-50 space-y-0.5"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = locale === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => {
                  setLocale(opt.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FAF8F2] font-semibold text-[#142B4A] border border-[#D4A84F]/50'
                    : 'font-medium text-[#263238] hover:bg-[#F7F7F7] hover:text-[#142B4A]'
                }`}
              >
                <span>{opt.label}</span>
                {isActive && (
                  <Check className="w-3.5 h-3.5 text-[#D4A84F]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
