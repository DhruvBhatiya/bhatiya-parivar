import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  BirthdayDeliveryStatus,
  BirthdayFeedResponse,
  BirthdayNotificationRecord,
  BirthdayNotificationType,
  BirthdayRunSummary,
  BirthdaySettings,
  PublicBirthdayMember,
} from '@/types/birthday';
import { FamilyMember } from '@/types/family';
import { createAdminClient } from './supabase/admin';
import { isSupabaseConfigured } from './family-auth';
import { listFamilies, logFamilyAudit } from './family-db';

const DATA_DIR = path.join(process.cwd(), 'data');
const BIRTHDAY_DB_FILE = path.join(DATA_DIR, 'birthday-data.json');

export const DEFAULT_BIRTHDAY_MESSAGE =
  'Happy Birthday! 🎂 Wishing you happiness, good health, success and prosperity. May your year ahead be filled with wonderful moments. With love, Bhatiya Parivar.';

const DEFAULT_SETTINGS: BirthdaySettings = {
  id: 'birthday-settings-1',
  wishes_enabled: true,
  email_enabled: false,
  whatsapp_enabled: false,
  custom_message: DEFAULT_BIRTHDAY_MESSAGE,
  notification_time: '08:00',
  timezone: 'Asia/Kolkata',
  updated_by: 'SYSTEM',
  updated_at: new Date().toISOString(),
};

interface LocalBirthdayDb {
  settings: BirthdaySettings;
  notifications: BirthdayNotificationRecord[];
}

function readLocalBirthdayDb(): LocalBirthdayDb {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(BIRTHDAY_DB_FILE)) {
    const initial: LocalBirthdayDb = { settings: DEFAULT_SETTINGS, notifications: [] };
    fs.writeFileSync(BIRTHDAY_DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(BIRTHDAY_DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      settings: parsed.settings || DEFAULT_SETTINGS,
      notifications: parsed.notifications || [],
    };
  } catch {
    return { settings: DEFAULT_SETTINGS, notifications: [] };
  }
}

function writeLocalBirthdayDb(db: LocalBirthdayDb) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(BIRTHDAY_DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

// -----------------------------------------------------------------------------
// PURE BIRTHDAY DATE DETECTION (Timezone-aware, Dec->Jan wrap, Feb 29 policy)
// -----------------------------------------------------------------------------

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getZonedDateParts(
  date: Date = new Date(),
  timeZone = 'Asia/Kolkata'
): { year: number; month: number; day: number; isoDate: string } {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const isoDate = formatter.format(date); // YYYY-MM-DD
  const [y, m, d] = isoDate.split('-').map((n) => parseInt(n, 10));
  return { year: y, month: m, day: d, isoDate };
}

/**
 * Policy for Feb 29 birthdays:
 * In non-leap years, Feb 29 birthdays are observed on Feb 28.
 */
export function getEffectiveMonthDay(
  dobMonth: number,
  dobDay: number,
  targetYear: number
): { month: number; day: number; celebratedFeb29OnFeb28: boolean } {
  if (dobMonth === 2 && dobDay === 29 && !isLeapYear(targetYear)) {
    return { month: 2, day: 28, celebratedFeb29OnFeb28: true };
  }
  return { month: dobMonth, day: dobDay, celebratedFeb29OnFeb28: false };
}

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function matchBirthdayWindow(
  dobStr: string | null | undefined,
  referenceDate: Date = new Date(),
  timeZone = 'Asia/Kolkata',
  windowDays = 7
): {
  daysUntil: number;
  birthdayLabel: string;
  celebratedFeb29OnFeb28: boolean;
} | null {
  if (!dobStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dobStr.trim());
  if (!match) return null;

  const dobMonth = parseInt(match[2], 10);
  const dobDay = parseInt(match[3], 10);
  if (dobMonth < 1 || dobMonth > 12 || dobDay < 1 || dobDay > 31) return null;

  const today = getZonedDateParts(referenceDate, timeZone);
  const todayUtc = Date.UTC(today.year, today.month - 1, today.day);

  // Check current year and next year (handles Dec -> Jan transition seamlessly)
  for (const candidateYear of [today.year, today.year + 1]) {
    const eff = getEffectiveMonthDay(dobMonth, dobDay, candidateYear);
    const candidateUtc = Date.UTC(candidateYear, eff.month - 1, eff.day);
    const diffDays = Math.round((candidateUtc - todayUtc) / 86400000);

    if (diffDays >= 0 && diffDays <= windowDays) {
      return {
        daysUntil: diffDays,
        birthdayLabel: `${MONTH_SHORT[eff.month - 1]} ${eff.day}`,
        celebratedFeb29OnFeb28: eff.celebratedFeb29OnFeb28,
      };
    }
  }

  return null;
}

export function getCalendarWeekBounds(
  referenceDate: Date = new Date(),
  timeZone = 'Asia/Kolkata'
): {
  todayUtc: number;
  weekStartUtc: number;
  weekEndUtc: number;
  weekRangeLabel: string;
} {
  const today = getZonedDateParts(referenceDate, timeZone);
  const todayUtc = Date.UTC(today.year, today.month - 1, today.day);
  const dayOfWeek = new Date(todayUtc).getUTCDay(); // 0=Sun, 1=Mon..6=Sat
  const diffFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const weekStartUtc = todayUtc - diffFromMonday * 86400000;
  const weekEndUtc = weekStartUtc + 6 * 86400000;

  const startDate = new Date(weekStartUtc);
  const endDate = new Date(weekEndUtc);
  const startLabel = `${MONTH_SHORT[startDate.getUTCMonth()]} ${startDate.getUTCDate()}`;
  const endLabel = `${MONTH_SHORT[endDate.getUTCMonth()]} ${endDate.getUTCDate()}`;

  return {
    todayUtc,
    weekStartUtc,
    weekEndUtc,
    weekRangeLabel: `${startLabel} – ${endLabel}`,
  };
}

export function matchCurrentCalendarWeek(
  dobStr: string | null | undefined,
  referenceDate: Date = new Date(),
  timeZone = 'Asia/Kolkata'
): {
  daysUntil: number;
  birthdayLabel: string;
  celebratedFeb29OnFeb28: boolean;
} | null {
  if (!dobStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dobStr.trim());
  if (!match) return null;

  const dobMonth = parseInt(match[2], 10);
  const dobDay = parseInt(match[3], 10);
  if (dobMonth < 1 || dobMonth > 12 || dobDay < 1 || dobDay > 31) return null;

  const today = getZonedDateParts(referenceDate, timeZone);
  const { todayUtc, weekEndUtc } = getCalendarWeekBounds(referenceDate, timeZone);

  for (const candidateYear of [today.year - 1, today.year, today.year + 1]) {
    const eff = getEffectiveMonthDay(dobMonth, dobDay, candidateYear);
    const candidateUtc = Date.UTC(candidateYear, eff.month - 1, eff.day);
    if (candidateUtc >= todayUtc && candidateUtc <= weekEndUtc) {
      const diffDays = Math.round((candidateUtc - todayUtc) / 86400000);
      return {
        daysUntil: diffDays,
        birthdayLabel: `${MONTH_SHORT[eff.month - 1]} ${eff.day}`,
        celebratedFeb29OnFeb28: eff.celebratedFeb29OnFeb28,
      };
    }
  }

  return null;
}

function sanitizePublicPhoto(photoUrl?: string | null): string | null {
  if (!photoUrl) return null;
  // Never expose private admin-gated storage proxy URLs on public pages
  if (photoUrl.startsWith('/api/admin/')) return null;
  return photoUrl;
}

// -----------------------------------------------------------------------------
// SETTINGS & PUBLIC FEED
// -----------------------------------------------------------------------------

export async function getBirthdaySettings(): Promise<BirthdaySettings> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('birthday_settings')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (data) return data as BirthdaySettings;
  }
  return readLocalBirthdayDb().settings;
}

export async function updateBirthdaySettings(
  updates: Partial<
    Pick<
      BirthdaySettings,
      | 'wishes_enabled'
      | 'email_enabled'
      | 'whatsapp_enabled'
      | 'custom_message'
      | 'notification_time'
      | 'timezone'
    >
  >,
  adminIdentifier: string
): Promise<BirthdaySettings> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const current = await getBirthdaySettings();
    const { data, error } = await supabase
      .from('birthday_settings')
      .update({
        ...updates,
        updated_by: adminIdentifier,
        updated_at: new Date().toISOString(),
      })
      .eq('id', current.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);

    await logFamilyAudit({
      user_id: adminIdentifier,
      action: 'UPDATE_BIRTHDAY_SETTINGS',
      entity_type: 'BIRTHDAY_SETTINGS',
      entity_id: current.id,
      new_values: updates as Record<string, unknown>,
    });

    return data as BirthdaySettings;
  }

  const db = readLocalBirthdayDb();
  db.settings = {
    ...db.settings,
    ...updates,
    updated_by: adminIdentifier,
    updated_at: new Date().toISOString(),
  };
  writeLocalBirthdayDb(db);
  return db.settings;
}

async function fetchActiveMembersWithDob(): Promise<FamilyMember[]> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('family_members')
      .select('id, family_id, member_code, full_name, date_of_birth, profile_photo, mobile, email, linked_profile_id, status')
      .eq('status', 'ACTIVE')
      .not('date_of_birth', 'is', null);
    if (error) throw new Error(error.message);
    return (data || []) as FamilyMember[];
  }

  const families = await listFamilies({ includeMembers: true });
  const members: FamilyMember[] = [];
  for (const f of families) {
    if (f.status !== 'ACTIVE') continue;
    for (const m of f.members || []) {
      if (m.status === 'ACTIVE' && m.date_of_birth) {
        members.push(m);
      }
    }
  }
  return members;
}

interface PublicBirthdaySourceMember {
  id: string;
  full_name: string;
  family_name: string;
  date_of_birth: string | null;
  profile_photo: string | null;
}

async function fetchPublicBirthdayMembers(): Promise<PublicBirthdaySourceMember[]> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const [familiesRes, membersRes] = await Promise.all([
      supabase
        .from('families')
        .select('id, family_name')
        .eq('status', 'ACTIVE')
        .eq('is_public', true),
      supabase
        .from('family_members')
        .select('id, family_id, full_name, date_of_birth, profile_photo')
        .eq('status', 'ACTIVE')
        .not('date_of_birth', 'is', null),
    ]);

    if (familiesRes.error) throw new Error(familiesRes.error.message);
    if (membersRes.error) throw new Error(membersRes.error.message);

    const familyMap = new Map<string, string>();
    for (const f of familiesRes.data || []) {
      familyMap.set(f.id as string, (f.family_name as string) || '');
    }

    const result: PublicBirthdaySourceMember[] = [];
    for (const row of membersRes.data || []) {
      const familyName = familyMap.get(row.family_id as string);
      if (familyName === undefined) continue; // Skip inactive or non-public families
      result.push({
        id: row.id as string,
        full_name: row.full_name as string,
        family_name: familyName,
        date_of_birth: row.date_of_birth as string | null,
        profile_photo: row.profile_photo as string | null,
      });
    }
    return result;
  }

  const families = await listFamilies({ includeMembers: true });
  const members: PublicBirthdaySourceMember[] = [];
  for (const f of families) {
    if (f.status !== 'ACTIVE' || !f.is_public) continue;
    for (const m of f.members || []) {
      if (m.status === 'ACTIVE' && m.date_of_birth) {
        members.push({
          id: m.id,
          full_name: m.full_name,
          family_name: f.family_name,
          date_of_birth: m.date_of_birth,
          profile_photo: m.profile_photo || null,
        });
      }
    }
  }
  return members;
}

export async function getBirthdayFeed(
  referenceDate: Date = new Date()
): Promise<BirthdayFeedResponse> {
  const settings = await getBirthdaySettings();
  const tz = settings.timezone || 'Asia/Kolkata';
  const todayParts = getZonedDateParts(referenceDate, tz);
  const todayLabel = `${MONTH_SHORT[todayParts.month - 1]} ${todayParts.day}`;
  const { weekRangeLabel } = getCalendarWeekBounds(referenceDate, tz);

  if (!settings.wishes_enabled) {
    return {
      wishes_enabled: false,
      whatsapp_enabled: settings.whatsapp_enabled,
      custom_message: settings.custom_message,
      today_label: todayLabel,
      week_range_label: weekRangeLabel,
      today: [],
      tomorrow: [],
      upcoming: [],
      weekly_birthdays: [],
    };
  }

  const members = await fetchPublicBirthdayMembers();
  const matched: PublicBirthdayMember[] = [];
  const weeklyMatched: PublicBirthdayMember[] = [];

  for (const m of members) {
    const win = matchBirthdayWindow(m.date_of_birth, referenceDate, tz, 7);
    if (win) {
      matched.push({
        id: m.id,
        full_name: m.full_name,
        family_name: m.family_name,
        profile_photo: sanitizePublicPhoto(m.profile_photo),
        birthday_label: win.birthdayLabel,
        days_until: win.daysUntil,
        is_today: win.daysUntil === 0,
        is_tomorrow: win.daysUntil === 1,
        celebrated_feb29_on_feb28: win.celebratedFeb29OnFeb28,
      });
    }

    const weekWin = matchCurrentCalendarWeek(m.date_of_birth, referenceDate, tz);
    if (weekWin) {
      weeklyMatched.push({
        id: m.id,
        full_name: m.full_name,
        family_name: m.family_name,
        profile_photo: sanitizePublicPhoto(m.profile_photo),
        birthday_label: weekWin.birthdayLabel,
        days_until: weekWin.daysUntil,
        is_today: weekWin.daysUntil === 0,
        is_tomorrow: weekWin.daysUntil === 1,
        celebrated_feb29_on_feb28: weekWin.celebratedFeb29OnFeb28,
      });
    }
  }

  matched.sort((a, b) => a.days_until - b.days_until || a.full_name.localeCompare(b.full_name));
  weeklyMatched.sort(
    (a, b) => a.days_until - b.days_until || a.full_name.localeCompare(b.full_name)
  );

  return {
    wishes_enabled: true,
    whatsapp_enabled: settings.whatsapp_enabled,
    custom_message: settings.custom_message || DEFAULT_BIRTHDAY_MESSAGE,
    today_label: todayLabel,
    week_range_label: weekRangeLabel,
    today: matched.filter((m) => m.is_today),
    tomorrow: matched.filter((m) => m.is_tomorrow),
    upcoming: matched.filter((m) => !m.is_today),
    weekly_birthdays: weeklyMatched,
  };
}

// -----------------------------------------------------------------------------
// NOTIFICATION PROVIDERS & HISTORY
// -----------------------------------------------------------------------------

async function deliverWebsiteNotification(
  member: FamilyMember,
  message: string
): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured() && member.linked_profile_id) {
    const supabase = createAdminClient();
    const { error } = await supabase.from('notifications').insert({
      user_id: member.linked_profile_id,
      title: `Happy Birthday, ${member.full_name}! 🎂`,
      message,
      notification_type: 'ANNOUNCEMENT',
      link: '/',
    });
    if (error) return { ok: false, error: error.message };
  }
  return { ok: true };
}

async function deliverEmailNotification(
  member: FamilyMember,
  message: string
): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.BIRTHDAY_FROM_EMAIL;

  if (!apiKey || !fromEmail) {
    return {
      ok: false,
      error: 'Email provider not configured (set RESEND_API_KEY and BIRTHDAY_FROM_EMAIL).',
    };
  }
  if (!member.email) {
    return { ok: false, error: 'Member has no email address on record.' };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [member.email],
        subject: `Happy Birthday, ${member.full_name}! 🎂 - Bhatiya Parivar`,
        text: `Dear ${member.full_name},\n\n${message}`,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return { ok: false, error: `Email API error (${res.status}): ${errText.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : 'Email send failed' };
  }
}

async function deliverWhatsAppNotification(
  member: FamilyMember,
  message: string
): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    return {
      ok: false,
      error:
        'WhatsApp Business API not configured (set WHATSAPP_API_TOKEN and WHATSAPP_PHONE_NUMBER_ID).',
    };
  }
  if (!member.mobile) {
    return { ok: false, error: 'Member has no mobile number on record.' };
  }

  const normalizedPhone = member.mobile.replace(/\D/g, '');
  if (normalizedPhone.length < 10) {
    return { ok: false, error: 'Invalid mobile number for WhatsApp delivery.' };
  }

  try {
    const templateName = process.env.WHATSAPP_BIRTHDAY_TEMPLATE_NAME;
    const payload = templateName
      ? {
          messaging_product: 'whatsapp',
          to: normalizedPhone,
          type: 'template',
          template: {
            name: templateName,
            language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
            components: [
              {
                type: 'body',
                parameters: [{ type: 'text', text: member.full_name }],
              },
            ],
          },
        }
      : {
          messaging_product: 'whatsapp',
          to: normalizedPhone,
          type: 'text',
          text: { body: `Dear ${member.full_name},\n\n${message}` },
        };

    const res = await fetch(
      `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return { ok: false, error: `WhatsApp API error (${res.status}): ${errText.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : 'WhatsApp send failed' };
  }
}

async function dispatchChannel(
  channel: BirthdayNotificationType,
  member: FamilyMember,
  message: string
): Promise<{ ok: boolean; error?: string }> {
  if (channel === 'WEBSITE') return deliverWebsiteNotification(member, message);
  if (channel === 'EMAIL') return deliverEmailNotification(member, message);
  return deliverWhatsAppNotification(member, message);
}

export async function listBirthdayNotifications(
  limit = 100
): Promise<BirthdayNotificationRecord[]> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('birthday_notifications')
      .select('*, family_members(full_name, member_code)')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);

    return ((data || []) as Array<
      BirthdayNotificationRecord & {
        family_members?: { full_name: string; member_code: string } | null;
      }
    >).map(({ family_members, ...row }) => ({
      ...row,
      member_name: family_members?.full_name,
      member_code: family_members?.member_code,
    }));
  }

  return readLocalBirthdayDb().notifications.slice(0, limit);
}

export async function runDailyBirthdayNotifications(options?: {
  referenceDate?: Date;
  triggeredBy?: string;
}): Promise<BirthdayRunSummary> {
  const settings = await getBirthdaySettings();
  const tz = settings.timezone || 'Asia/Kolkata';
  const refDate = options?.referenceDate || new Date();
  const today = getZonedDateParts(refDate, tz);
  const triggeredBy = options?.triggeredBy || 'SCHEDULER';

  if (!settings.wishes_enabled) {
    return {
      date: today.isoDate,
      matchedMembers: 0,
      sentCount: 0,
      skippedDuplicateCount: 0,
      failedCount: 0,
      skippedDisabled: true,
    };
  }

  const members = await fetchActiveMembersWithDob();
  const todaysMembers = members.filter((m) => {
    const win = matchBirthdayWindow(m.date_of_birth, refDate, tz, 0);
    return Boolean(win && win.daysUntil === 0);
  });

  const channels: BirthdayNotificationType[] = ['WEBSITE'];
  if (settings.email_enabled) channels.push('EMAIL');
  if (settings.whatsapp_enabled) channels.push('WHATSAPP');

  let sentCount = 0;
  let skippedDuplicateCount = 0;
  let failedCount = 0;

  for (const member of todaysMembers) {
    for (const channel of channels) {
      if (isSupabaseConfigured()) {
        const supabase = createAdminClient();
        const { data: existing } = await supabase
          .from('birthday_notifications')
          .select('id, delivery_status')
          .eq('family_member_id', member.id)
          .eq('birthday_date', today.isoDate)
          .eq('notification_type', channel)
          .maybeSingle();

        if (existing && existing.delivery_status === 'SENT') {
          skippedDuplicateCount++;
          continue;
        }

        const delivery = await dispatchChannel(channel, member, settings.custom_message);
        const status: BirthdayDeliveryStatus = delivery.ok ? 'SENT' : 'FAILED';
        const sentAt = delivery.ok ? new Date().toISOString() : null;

        await supabase.from('birthday_notifications').upsert(
          {
            family_member_id: member.id,
            birthday_date: today.isoDate,
            notification_type: channel,
            delivery_status: status,
            sent_at: sentAt,
            error_details: delivery.error || null,
          },
          { onConflict: 'family_member_id,birthday_date,notification_type' }
        );

        if (delivery.ok) sentCount++;
        else failedCount++;
      } else {
        const db = readLocalBirthdayDb();
        const existingIdx = db.notifications.findIndex(
          (n) =>
            n.family_member_id === member.id &&
            n.birthday_date === today.isoDate &&
            n.notification_type === channel
        );
        if (existingIdx !== -1 && db.notifications[existingIdx].delivery_status === 'SENT') {
          skippedDuplicateCount++;
          continue;
        }

        const delivery = await dispatchChannel(channel, member, settings.custom_message);
        const now = new Date().toISOString();
        const record: BirthdayNotificationRecord = {
          id: existingIdx !== -1 ? db.notifications[existingIdx].id : crypto.randomUUID(),
          family_member_id: member.id,
          member_name: member.full_name,
          member_code: member.member_code,
          birthday_date: today.isoDate,
          notification_type: channel,
          delivery_status: delivery.ok ? 'SENT' : 'FAILED',
          sent_at: delivery.ok ? now : null,
          error_details: delivery.error || null,
          created_at: existingIdx !== -1 ? db.notifications[existingIdx].created_at : now,
          updated_at: now,
        };

        if (existingIdx !== -1) db.notifications[existingIdx] = record;
        else db.notifications.unshift(record);
        writeLocalBirthdayDb(db);

        if (delivery.ok) sentCount++;
        else failedCount++;
      }
    }
  }

  const summary: BirthdayRunSummary = {
    date: today.isoDate,
    matchedMembers: todaysMembers.length,
    sentCount,
    skippedDuplicateCount,
    failedCount,
  };

  await logFamilyAudit({
    user_id: triggeredBy,
    action: 'RUN_BIRTHDAY_NOTIFICATIONS',
    entity_type: 'BIRTHDAY_NOTIFICATIONS',
    entity_id: today.isoDate,
    new_values: summary as unknown as Record<string, unknown>,
  });

  return summary;
}

export async function retryBirthdayNotification(
  notificationId: string,
  adminIdentifier: string
): Promise<BirthdayNotificationRecord> {
  const settings = await getBirthdaySettings();
  const members = await fetchActiveMembersWithDob();

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data: rec, error } = await supabase
      .from('birthday_notifications')
      .select('*')
      .eq('id', notificationId)
      .maybeSingle();

    if (error || !rec) throw new Error('Notification record not found.');
    const member = members.find((m) => m.id === rec.family_member_id);
    if (!member) throw new Error('Associated active family member not found.');

    const delivery = await dispatchChannel(
      rec.notification_type as BirthdayNotificationType,
      member,
      settings.custom_message
    );

    const { data: updated, error: upErr } = await supabase
      .from('birthday_notifications')
      .update({
        delivery_status: delivery.ok ? 'SENT' : 'FAILED',
        sent_at: delivery.ok ? new Date().toISOString() : null,
        error_details: delivery.error || null,
      })
      .eq('id', notificationId)
      .select('*')
      .single();

    if (upErr) throw new Error(upErr.message);

    await logFamilyAudit({
      user_id: adminIdentifier,
      action: 'RETRY_BIRTHDAY_NOTIFICATION',
      entity_type: 'BIRTHDAY_NOTIFICATIONS',
      entity_id: notificationId,
      new_values: { status: updated.delivery_status },
    });

    return {
      ...(updated as BirthdayNotificationRecord),
      member_name: member.full_name,
      member_code: member.member_code,
    };
  }

  const db = readLocalBirthdayDb();
  const idx = db.notifications.findIndex((n) => n.id === notificationId);
  if (idx === -1) throw new Error('Notification record not found.');

  const rec = db.notifications[idx];
  const member = members.find((m) => m.id === rec.family_member_id);
  if (!member) throw new Error('Associated active family member not found.');

  const delivery = await dispatchChannel(rec.notification_type, member, settings.custom_message);
  const now = new Date().toISOString();
  db.notifications[idx] = {
    ...rec,
    delivery_status: delivery.ok ? 'SENT' : 'FAILED',
    sent_at: delivery.ok ? now : null,
    error_details: delivery.error || null,
    updated_at: now,
  };
  writeLocalBirthdayDb(db);
  return db.notifications[idx];
}
