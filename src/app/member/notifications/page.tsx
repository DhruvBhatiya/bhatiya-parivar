'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  Wallet,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { NotificationItem } from '@/types/yuva';
import { BlurFade } from '@/components/magicui/blur-fade';

export default function MemberNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      const authRes = await fetch('/api/yuva/auth');
      const authData = await authRes.json();
      if (authData.member) {
        const res = await fetch(`/api/yuva/notifications?user_id=${authData.member.id}`);
        const data = await res.json();
        if (data.notifications) {
          setNotifications(data.notifications);
        }
      }
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  }

  const handleMarkAsRead = async (id: string) => {
    try {
      await fetch('/api/yuva/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'DUE_GENERATED':
        return <Wallet className="w-4 h-4 text-orange-500" />;
      case 'PAYMENT_CONFIRMED':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'MEMBERSHIP_APPROVAL':
        return <ShieldCheck className="w-4 h-4 text-blue-500" />;
      default:
        return <Bell className="w-4 h-4 text-primary" />;
    }
  };

  return (
    <div className="space-y-6">
      <BlurFade inView>
        <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
          <h1 className="text-xl font-black text-text-primary">Member Notification Center</h1>
          <p className="text-xs text-text-secondary">
            Alerts on contribution generation, payment receipts, committee reminders, and announcements.
          </p>
        </div>
      </BlurFade>

      <div className="space-y-3">
        {loading ? (
          <div className="py-16 text-center text-xs text-text-muted">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-8 rounded-3xl border border-dashed border-border text-center space-y-2 bg-surface/50">
            <Bell className="w-8 h-8 text-text-muted mx-auto" />
            <p className="text-xs text-text-secondary">You have no notifications right now.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 rounded-3xl border transition-all flex items-start justify-between gap-4 ${
                n.is_read
                  ? 'border-border bg-surface text-text-secondary'
                  : 'border-primary/30 bg-primary/5 text-text-primary shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-2xl bg-surface border border-border shrink-0 mt-0.5">
                  {getIcon(n.notification_type)}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-text-primary">{n.title}</h3>
                    {!n.is_read && (
                      <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                    )}
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">{n.message}</p>
                  <span className="text-[10px] text-text-muted block">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.link && (
                  <Link
                    href={n.link}
                    className="p-2 rounded-xl border border-border bg-surface hover:bg-surface-hover text-primary transition-colors text-xs font-semibold flex items-center gap-1"
                  >
                    <span>View</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
                {!n.is_read && (
                  <button
                    onClick={() => handleMarkAsRead(n.id)}
                    className="p-2 rounded-xl text-[11px] font-semibold text-text-muted hover:text-text-primary"
                  >
                    Mark as read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

