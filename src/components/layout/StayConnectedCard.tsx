'use client';

import React from 'react';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

export default function StayConnectedCard() {
  const { messages } = useLanguage();

  return (
    <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] p-4 space-y-3">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#D4A84F]" aria-hidden="true" />
          <h3 className="font-heading text-base font-bold text-[#142B4A]">
            {messages.sidebar.stayConnectedTitle}
          </h3>
        </div>
        <p className="text-xs text-[#64748B] leading-relaxed">
          {messages.sidebar.stayConnectedDesc}
        </p>
      </div>

      <Link
        href="/family/register"
        className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#D4A84F] hover:bg-[#FAF8F2] transition-colors"
      >
        <Users className="w-3.5 h-3.5 text-[#D4A84F]" />
        <span>{messages.sidebar.joinCommunity}</span>
      </Link>
    </div>
  );
}
