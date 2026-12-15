'use client';

import React, { useEffect, useState } from 'react';
import {
  Cake,
  Save,
  Play,
  RefreshCw,
  Mail,
  MessageCircle,
  Globe,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { BirthdayNotificationRecord, BirthdaySettings } from '@/types/birthday';
import { useToast } from '@/components/Toast';

export default function BirthdayAdminTab() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<BirthdaySettings | null>(null);
  const [notifications, setNotifications] = useState<BirthdayNotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/birthdays/settings');
      const data = await res.json();
      if (res.ok && data.success) {
        setSettings(data.settings);
        setNotifications(data.notifications || []);
      }
    } catch {
      showToast('Failed to load birthday settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/admin/birthdays/settings')
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!active) return;
        if (ok && d.success) {
          setSettings(d.settings);
          setNotifications(d.notifications || []);
        }
      })
      .catch(() => {
        if (active) showToast('Failed to load birthday settings', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/birthdays/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wishes_enabled: settings.wishes_enabled,
          email_enabled: settings.email_enabled,
          whatsapp_enabled: settings.whatsapp_enabled,
          custom_message: settings.custom_message,
          notification_time: settings.notification_time,
          timezone: settings.timezone,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSettings(data.settings);
        showToast('Birthday settings saved', 'success');
      } else {
        showToast(data.error || 'Failed to save settings', 'error');
      }
    } catch {
      showToast('Network error saving settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRunNow = async () => {
    setRunning(true);
    try {
      const res = await fetch('/api/admin/birthdays/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'RUN_TODAY' }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.summary) {
        const s = data.summary;
        showToast(
          `Checked ${s.matchedMembers} birthdays: ${s.sentCount} sent, ${s.skippedDuplicateCount} skipped, ${s.failedCount} failed.`,
          'success'
        );
        fetchAll();
      } else {
        showToast(data.error || 'Birthday run failed', 'error');
      }
    } catch {
      showToast('Network error running birthday check', 'error');
    } finally {
      setRunning(false);
    }
  };

  const handleRetry = async (id: string) => {
    setRetryingId(id);
    try {
      const res = await fetch('/api/admin/birthdays/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'RETRY', notificationId: id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(
          data.record?.delivery_status === 'SENT'
            ? 'Notification retried and sent!'
            : `Retry failed: ${data.record?.error_details || 'Unknown error'}`,
          data.record?.delivery_status === 'SENT' ? 'success' : 'error'
        );
        fetchAll();
      } else {
        showToast(data.error || 'Retry failed', 'error');
      }
    } catch {
      showToast('Network error retrying notification', 'error');
    } finally {
      setRetryingId(null);
    }
  };

  if (loading || !settings) {
    return (
      <div className="space-y-4">
        <div className="h-48 rounded-3xl border border-border bg-surface animate-pulse" />
        <div className="h-64 rounded-3xl border border-border bg-surface animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
            <Cake className="w-3.5 h-3.5" />
            Automatic Birthday System
          </span>
          <h2 className="text-xl font-black text-text-primary">
            Birthday Wishes & Notification Settings
          </h2>
          <p className="text-xs text-text-secondary">
            Configure homepage birthday cards, daily 8:00 AM IST notifications, and delivery channels.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunNow}
          disabled={running}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60 self-start sm:self-auto"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{running ? 'Running Check...' : 'Run Birthday Check Now'}</span>
        </button>
      </div>

      {/* Settings Form + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-5"
        >
          <h3 className="text-sm font-bold text-text-primary">Channel & Schedule Controls</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="p-3.5 rounded-2xl border border-border bg-surface-subtle flex items-center justify-between gap-2 cursor-pointer">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-primary" />
                <span className="text-xs font-bold text-text-primary">Website Wishes</span>
              </div>
              <input
                type="checkbox"
                checked={settings.wishes_enabled}
                onChange={(e) =>
                  setSettings({ ...settings, wishes_enabled: e.target.checked })
                }
                className="rounded border-border text-primary focus:ring-primary"
              />
            </label>

            <label className="p-3.5 rounded-2xl border border-border bg-surface-subtle flex items-center justify-between gap-2 cursor-pointer">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-sky-600" />
                <span className="text-xs font-bold text-text-primary">Email</span>
              </div>
              <input
                type="checkbox"
                checked={settings.email_enabled}
                onChange={(e) =>
                  setSettings({ ...settings, email_enabled: e.target.checked })
                }
                className="rounded border-border text-primary focus:ring-primary"
              />
            </label>

            <label className="p-3.5 rounded-2xl border border-border bg-surface-subtle flex items-center justify-between gap-2 cursor-pointer">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-text-primary">WhatsApp</span>
              </div>
              <input
                type="checkbox"
                checked={settings.whatsapp_enabled}
                onChange={(e) =>
                  setSettings({ ...settings, whatsapp_enabled: e.target.checked })
                }
                className="rounded border-border text-primary focus:ring-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-text-muted" />
                Notification Time (24h)
              </label>
              <input
                type="time"
                value={settings.notification_time}
                onChange={(e) =>
                  setSettings({ ...settings, notification_time: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Timezone</label>
              <input
                type="text"
                value={settings.timezone}
                onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-secondary">
              Custom Birthday Greeting Message
            </label>
            <textarea
              rows={4}
              required
              value={settings.custom_message}
              onChange={(e) => setSettings({ ...settings, custom_message: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary resize-none focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Birthday Settings'}</span>
            </button>
          </div>
        </form>

        {/* Live Card Preview */}
        <div className="lg:col-span-5 p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-text-primary">Homepage Card Preview</h3>
            <span className="text-[11px] font-semibold text-text-muted">Live Preview</span>
          </div>

          <div className="p-6 rounded-3xl border border-primary/30 bg-surface-subtle/50 space-y-4 relative">
            <Sparkles className="w-4 h-4 text-accent absolute top-4 right-4" />
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl border-2 border-primary/25 bg-primary/10 flex items-center justify-center font-black text-primary text-lg">
                R
              </div>
              <div>
                <span className="px-2 py-0.5 rounded-full bg-primary text-white text-[10px] font-bold uppercase">
                  Today • Dec 14
                </span>
                <p className="text-base font-black text-text-primary mt-1">Rameshbhai Bhatiya</p>
              </div>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed pt-3 border-t border-border">
              {settings.custom_message}
            </p>
          </div>
        </div>
      </div>

      {/* Notification History */}
      <div className="rounded-3xl border border-border bg-surface shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-bold text-text-primary">
            Birthday Notification History ({notifications.length})
          </h3>
          <button
            type="button"
            onClick={fetchAll}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="p-10 text-center text-xs text-text-secondary">
            No birthday notifications have been logged yet. Click &ldquo;Run Birthday Check Now&rdquo; to test.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-surface-subtle border-b border-border text-[11px] font-bold text-text-secondary uppercase">
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Channel</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Details</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {notifications.map((n) => (
                  <tr key={n.id} className="hover:bg-surface-hover/50">
                    <td className="py-3 px-4 font-semibold text-text-primary">
                      {n.member_name || n.family_member_id}
                      {n.member_code && (
                        <span className="ml-1.5 text-[11px] font-mono text-text-muted">
                          ({n.member_code})
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-text-secondary">{n.birthday_date}</td>
                    <td className="py-3 px-3 font-bold text-text-primary">{n.notification_type}</td>
                    <td className="py-3 px-3">
                      {n.delivery_status === 'SENT' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 font-bold text-[10px]">
                          <CheckCircle2 className="w-3 h-3" /> SENT
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 font-bold text-[10px]">
                          <AlertCircle className="w-3 h-3" /> {n.delivery_status}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-text-secondary max-w-xs truncate">
                      {n.error_details || (n.sent_at ? new Date(n.sent_at).toLocaleString() : '—')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {n.delivery_status === 'FAILED' && (
                        <button
                          type="button"
                          disabled={retryingId === n.id}
                          onClick={() => handleRetry(n.id)}
                          className="px-3 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 font-bold text-[11px] cursor-pointer disabled:opacity-50"
                        >
                          {retryingId === n.id ? 'Retrying...' : 'Retry'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
