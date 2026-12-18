export type BirthdayNotificationType = 'WEBSITE' | 'EMAIL' | 'WHATSAPP';
export type BirthdayDeliveryStatus = 'PENDING' | 'SENT' | 'FAILED';

export interface BirthdaySettings {
  id: string;
  wishes_enabled: boolean;
  email_enabled: boolean;
  whatsapp_enabled: boolean;
  custom_message: string;
  notification_time: string; // HH:mm
  timezone: string; // e.g. Asia/Kolkata
  updated_by: string;
  updated_at: string;
}

export interface BirthdayNotificationRecord {
  id: string;
  family_member_id: string;
  member_name?: string;
  member_code?: string;
  birthday_date: string; // YYYY-MM-DD
  notification_type: BirthdayNotificationType;
  delivery_status: BirthdayDeliveryStatus;
  sent_at?: string | null;
  error_details?: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Public-facing birthday card DTO.
 * Strictly omits full DOB, birth year, email, mobile, and address.
 */
export interface PublicBirthdayMember {
  id: string;
  full_name: string;
  family_name?: string;
  profile_photo: string | null;
  birthday_label: string; // e.g., "Dec 14" (no birth year)
  days_until: number; // 0 = today, 1 = tomorrow, 2..6 = upcoming this week
  is_today: boolean;
  is_tomorrow: boolean;
  celebrated_feb29_on_feb28?: boolean;
}

export interface BirthdayFeedResponse {
  wishes_enabled: boolean;
  whatsapp_enabled?: boolean;
  custom_message: string;
  today_label: string;
  week_range_label?: string;
  today: PublicBirthdayMember[];
  tomorrow: PublicBirthdayMember[];
  upcoming: PublicBirthdayMember[]; // next 7 days (excluding today, includes tomorrow)
  weekly_birthdays?: PublicBirthdayMember[]; // current calendar week (Mon-Sun) from today onward
}

export interface BirthdayRunSummary {
  date: string;
  matchedMembers: number;
  sentCount: number;
  skippedDuplicateCount: number;
  failedCount: number;
  skippedDisabled?: boolean;
}
