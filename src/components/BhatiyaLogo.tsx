'use client';

import React from 'react';

interface BhatiyaLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'mark' | 'horizontal';
  showTagline?: boolean;
}

export default function BhatiyaLogo({
  className = '',
  size = 'md',
  variant = 'full',
  showTagline = true,
}: BhatiyaLogoProps) {
  // Sizing mappings
  const markDimensions = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }[size];

  const textSize = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
    xl: 'text-2xl',
  }[size];

  const subtextSize = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
    xl: 'text-sm',
  }[size];

  // The Emblem represents:
  // 1. Three figures of a united family embracing in a circular harmony
  // 2. An eternal Diya/Flame of culture and heritage in the center
  // 3. The sacred arch of protective togetherness & prosperity
  const Emblem = (
    <div
      className={`relative ${markDimensions} rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-600 to-rose-600 p-0.5 shadow-md shadow-orange-500/20 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105`}
    >
      <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[14px] flex items-center justify-center p-1.5 overflow-hidden relative">
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/10 via-orange-500/10 to-rose-500/15 pointer-events-none" />

        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full text-orange-600 drop-shadow-xs"
        >
          <defs>
            <linearGradient id="bpGradPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="50%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
            <linearGradient id="bpGradGold" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>

          {/* Protective Outer Arch of Unity */}
          <path
            d="M 18 68 C 18 36, 82 36, 82 68"
            stroke="url(#bpGradPrimary)"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Central Diya/Flame - Symbol of Tradition & Cultural Light */}
          <path
            d="M 50 24 C 54 32, 57 37, 57 44 C 57 50, 53.5 54, 50 54 C 46.5 54, 43 50, 43 44 C 43 37, 46 32, 50 24 Z"
            fill="url(#bpGradGold)"
          />

          {/* Central Family Head (Guardian) */}
          <circle cx="50" cy="58" r="5" fill="url(#bpGradPrimary)" />

          {/* Left Family Member (Mother/Sister) */}
          <circle cx="34" cy="62" r="4.2" fill="url(#bpGradPrimary)" />

          {/* Right Family Member (Father/Brother) */}
          <circle cx="66" cy="62" r="4.2" fill="url(#bpGradPrimary)" />

          {/* Intertwined Connected Arms / Base of Harmony */}
          <path
            d="M 28 80 C 34 72, 42 70, 50 70 C 58 70, 66 72, 72 80"
            stroke="url(#bpGradPrimary)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* Foundation Arc / Lotus Base */}
          <path
            d="M 22 84 C 36 90, 64 90, 78 84"
            stroke="url(#bpGradGold)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );

  if (variant === 'mark') {
    return (
      <div className={`inline-flex items-center ${className}`}>
        {Emblem}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 group ${className}`}>
      {Emblem}
      <div className="flex flex-col text-left">
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-black tracking-tight text-text-primary ${textSize} transition-colors group-hover:text-primary`}>
            BHATIYA
          </span>
          <span className={`font-black tracking-tight text-primary ${textSize}`}>
            PARIVAR
          </span>
        </div>
        {showTagline && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`font-semibold tracking-wider text-text-muted uppercase ${subtextSize}`}>
              Ekta • Sanskruti • Gaurav
            </span>
            <span className="w-1 h-1 rounded-full bg-orange-500 inline-block" />
            <span className={`font-bold text-orange-600 ${subtextSize}`}>
              પરિવાર
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

