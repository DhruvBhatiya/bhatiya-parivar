'use client';

import React, { useEffect, useState } from 'react';
import {
  Cake,
  Sparkles,
  Send,
  Copy,
  Check,
  Share2,
  MessageCircle,
  X,
  CalendarDays,
} from 'lucide-react';
import { BirthdayFeedResponse, PublicBirthdayMember } from '@/types/birthday';
import { useLanguage } from '@/i18n/LanguageContext';

function buildPersonalizedWish(memberName: string): string {
  return `Happy Birthday, ${memberName}! 🎂🎉

May your special day bring happiness, good health, success and countless beautiful memories. Wishing you a wonderful year ahead!

Warm wishes from Bhatiya Parivar ❤️`;
}

function getStatusLabel(member: PublicBirthdayMember): string {
  if (member.is_today) return "Today's Birthday";
  if (member.is_tomorrow) return 'Tomorrow';
  return 'Upcoming This Week';
}

interface MemberAvatarProps {
  member: PublicBirthdayMember;
  highlight?: boolean;
}

function MemberAvatar({ member, highlight = false }: MemberAvatarProps) {
  return (
    <div
      className={`w-8 h-8 rounded-full flex items-center justify-center overflow-hidden shrink-0 border ${
        highlight
          ? 'border-[#D4A84F] bg-[#FFFFFF]'
          : 'border-[#EAEAEA] bg-[#FAF8F2]'
      }`}
    >
      {member.profile_photo ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={member.profile_photo}
          alt={member.full_name}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-xs font-bold text-[#142B4A]">
          {member.full_name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

interface UpcomingBirthdaysWidgetProps {
  hideHeader?: boolean;
}

export default function UpcomingBirthdaysWidget({
  hideHeader = false,
}: UpcomingBirthdaysWidgetProps) {
  const { messages } = useLanguage();
  const [feed, setFeed] = useState<BirthdayFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] =
    useState<PublicBirthdayMember | null>(null);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== 'undefined' && typeof navigator.share === 'function'
    );
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/birthdays')
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success) {
          setFeed(data);
        }
      })
      .catch(() => {
        // Keep sidebar resilient if birthday endpoint fails
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedMember) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedMember(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedMember]);

  if (loading) {
    return (
      <div className="space-y-2.5">
        {!hideHeader && (
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] px-1">
            {messages.birthdays.heading}
          </div>
        )}
        <div className="h-24 rounded-xl border border-[#EAEAEA] bg-[#FAF8F2]/50 animate-pulse" />
      </div>
    );
  }

  if (feed && !feed.wishes_enabled) {
    return null;
  }

  const weeklyList = feed
    ? feed.weekly_birthdays ?? [...feed.today, ...feed.upcoming]
    : [];
  const todayList = weeklyList.filter((m) => m.is_today);
  const upcomingThisWeek = weeklyList.filter((m) => !m.is_today);

  const wishText = selectedMember
    ? `${messages.birthdays.happyBirthdayPrefix} ${selectedMember.full_name}! 🎂🎉\n\n${messages.birthdays.wishBody}`
    : '';

  const handleCopy = async () => {
    if (!wishText || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(wishText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard write unavailable
    }
  };

  const handleNativeShare = async () => {
    if (!selectedMember || !wishText || !canNativeShare) return;
    try {
      await navigator.share({
        title: `Happy Birthday, ${selectedMember.full_name}!`,
        text: wishText,
      });
    } catch {
      // User cancelled native share
    }
  };

  const whatsappShareUrl = wishText
    ? `https://wa.me/?text=${encodeURIComponent(wishText)}`
    : '#';

  return (
    <div className="space-y-2.5">
      {!hideHeader && (
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            {messages.birthdays.heading}
          </span>
          {feed?.week_range_label && (
            <span className="text-[10px] font-medium text-[#64748B]">
              {feed.week_range_label}
            </span>
          )}
        </div>
      )}

      {weeklyList.length === 0 ? (
        <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] p-3.5 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#FAF8F2] border border-[#EAEAEA] flex items-center justify-center shrink-0">
            <Cake className="w-4 h-4 text-[#D4A84F]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#263238]">
              {messages.birthdays.noBirthdays}
            </p>
            <p className="text-[11px] text-[#64748B]">
              {feed?.week_range_label || messages.birthdays.monSun}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Today's Birthdays Highlight */}
          {todayList.map((member) => (
            <article
              key={member.id}
              className="rounded-xl border border-[#D4A84F]/50 bg-[#FAF8F2] p-3.5 space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <MemberAvatar member={member} highlight />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <Sparkles
                      className="w-3.5 h-3.5 text-[#D4A84F] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D4A84F]">
                      {messages.birthdays.todaysBirthday} • {member.birthday_label}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-[#142B4A] mt-0.5 truncate">
                    {messages.birthdays.happyBirthdayPrefix} {member.full_name}!
                  </h4>
                  {member.family_name && (
                    <p className="text-[11px] text-[#64748B] truncate">
                      {member.family_name}
                    </p>
                  )}
                  {member.celebrated_feb29_on_feb28 && (
                    <p className="text-[10px] text-[#64748B] mt-0.5">
                      {messages.birthdays.feb29Note}
                    </p>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-[#263238] leading-relaxed">
                {messages.birthdays.friendlyMessage}
              </p>

              <button
                type="button"
                onClick={() => {
                  setCopied(false);
                  setSelectedMember(member);
                }}
                className="w-full min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#D4A84F] hover:bg-[#FFFFFF]/80 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#D4A84F]" aria-hidden="true" />
                <span>{messages.birthdays.sendWishes}</span>
              </button>
            </article>
          ))}

          {/* Tomorrow & Upcoming This Week */}
          {upcomingThisWeek.length > 0 && (
            <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFFFF] divide-y divide-[#EAEAEA]">
              {upcomingThisWeek.map((member) => (
                <div
                  key={member.id}
                  className="p-2.5 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MemberAvatar member={member} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#142B4A] truncate">
                        {member.full_name}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                        {member.family_name && (
                          <>
                            <span className="truncate">{member.family_name}</span>
                            <span aria-hidden="true">•</span>
                          </>
                        )}
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <CalendarDays
                            className="w-3 h-3 text-[#D4A84F]"
                            aria-hidden="true"
                          />
                          {member.birthday_label}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      member.is_tomorrow
                        ? 'bg-[#FAF8F2] text-[#142B4A] border-[#D4A84F]/50'
                        : 'bg-[#FFFFFF] text-[#64748B] border-[#EAEAEA]'
                    }`}
                  >
                    {member.is_tomorrow ? messages.birthdays.tomorrow : messages.birthdays.thisWeek}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Birthday Wish Composer Dialog */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142B4A]/35 backdrop-blur-xs"
          onClick={() => setSelectedMember(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="birthday-wish-dialog-title"
            className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] shadow-xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FAF8F2] border border-[#D4A84F]/40 flex items-center justify-center shrink-0">
                  <Cake className="w-4 h-4 text-[#D4A84F]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3
                    id="birthday-wish-dialog-title"
                    className="text-sm font-bold text-[#142B4A] truncate"
                  >
                    {messages.birthdays.dialogTitle}
                  </h3>
                  <p className="text-xs text-[#64748B] truncate">
                    {messages.birthdays.forMember} {selectedMember.full_name}
                    {selectedMember.family_name
                      ? ` • ${selectedMember.family_name}`
                      : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Close birthday wish dialog"
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#142B4A] hover:bg-[#FAF8F2] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl border border-[#EAEAEA] bg-[#FAF8F2] p-3.5 text-xs text-[#263238] whitespace-pre-line leading-relaxed">
              {wishText}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex-1 min-w-[130px] min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#D4A84F] hover:bg-[#FAF8F2] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#D4A84F]" aria-hidden="true" />
                    <span>{messages.birthdays.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#D4A84F]" aria-hidden="true" />
                    <span>{messages.birthdays.copyMessage}</span>
                  </>
                )}
              </button>

              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#EAEAEA] hover:bg-[#FAF8F2] transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#D4A84F]" aria-hidden="true" />
                  <span>{messages.birthdays.share}</span>
                </button>
              )}

              {feed?.whatsapp_enabled && (
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#142B4A] bg-[#FFFFFF] border border-[#EAEAEA] hover:bg-[#FAF8F2] transition-colors"
                >
                  <MessageCircle
                    className="w-3.5 h-3.5 text-[#D4A84F]"
                    aria-hidden="true"
                  />
                  <span>{messages.birthdays.whatsapp}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
