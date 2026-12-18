'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { TocSectionItem } from './sidebar-config';
import { useLanguage } from '@/i18n/LanguageContext';

interface TocHeading {
  id: string;
  label: string;
  level: 2 | 3;
}

interface OnThisPageProps {
  title?: string;
  fallbackSections?: TocSectionItem[];
}

export default function OnThisPage({
  title = 'On This Page',
  fallbackSections = [],
}: OnThisPageProps) {
  const pathname = usePathname();
  const { messages } = useLanguage();
  const resolvedTitle = title === 'On This Page' ? messages.sidebar.onThisPage : title;
  const [headings, setHeadings] = useState<TocHeading[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Discover actual H2/H3 headings (and fallback section IDs) inside #main-center-content
  useEffect(() => {
    const collectHeadings = () => {
      const container = document.getElementById('main-center-content');
      if (!container) return;

      const domHeadings = Array.from(
        container.querySelectorAll<HTMLElement>('h1[data-toc], h2[id], h3[id]')
      );

      const collected: TocHeading[] = [];
      const seen = new Set<string>();

      for (const el of domHeadings) {
        const id = el.id || el.getAttribute('data-toc-id') || '';
        const rawLabel = el.getAttribute('data-toc') || el.textContent || '';
        const label = rawLabel.trim();
        if (!id || !label || seen.has(id)) continue;
        seen.add(id);
        collected.push({
          id,
          label,
          level: el.tagName === 'H3' ? 3 : 2,
        });
      }

      if (collected.length > 0) {
        setHeadings(collected);
        setActiveId((prev) => (prev && seen.has(prev) ? prev : collected[0].id));
      } else if (fallbackSections.length > 0) {
        const mapped = fallbackSections
          .filter((s) => document.getElementById(s.id) !== null)
          .map((s) => ({ id: s.id, label: s.label, level: 2 as const }));
        setHeadings(mapped);
        if (mapped.length > 0) {
          setActiveId((prev) =>
            prev && mapped.some((m) => m.id === prev) ? prev : mapped[0].id
          );
        }
      } else {
        setHeadings([]);
      }
    };

    collectHeadings();

    const container = document.getElementById('main-center-content');
    if (!container) return;

    const mutationObserver = new MutationObserver(() => {
      collectHeadings();
    });
    mutationObserver.observe(container, { childList: true, subtree: true });

    return () => mutationObserver.disconnect();
  }, [pathname, fallbackSections]);

  // Track visible sections with IntersectionObserver
  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-80px 0px -65% 0px',
        threshold: [0, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  // Automatically scroll the TOC itself when the active item is outside its visible area
  useEffect(() => {
    if (!activeId) return;
    const btn = itemRefs.current[activeId];
    if (btn) {
      btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeId]);

  if (headings.length === 0) {
    return null;
  }

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveId(id);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] px-1">
        {resolvedTitle}
      </div>
      <nav
        aria-label="Table of Contents"
        className="relative space-y-0.5 border-l border-[#EAEAEA] ml-1.5"
      >
        {headings.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              type="button"
              onClick={() => handleScrollTo(item.id)}
              className={`group relative w-full text-left py-1.5 pr-2 text-xs transition-colors cursor-pointer flex items-center ${
                item.level === 3 ? 'pl-6' : 'pl-3.5'
              } ${
                isActive
                  ? 'font-semibold text-[#142B4A]'
                  : 'font-normal text-[#64748B] hover:text-[#142B4A]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute -left-[1px] top-1.5 bottom-1.5 w-[2px] rounded-full transition-colors ${
                  isActive ? 'bg-[#D4A84F]' : 'bg-transparent group-hover:bg-[#EAEAEA]'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
