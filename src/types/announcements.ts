export const ANNOUNCEMENT_CATEGORIES = [
  'General Community News',
  'Important Announcements',
  'Community Notices',
  'Events & Celebrations',
  'Meeting Notifications',
  'Yuva Committee Updates',
  'Family Updates',
  'Emergency Notices',
  'Other Community Information',
] as const;

export type AnnouncementCategory = (typeof ANNOUNCEMENT_CATEGORIES)[number] | string;

export type AnnouncementPriority = 'normal' | 'important' | 'urgent';
export type AnnouncementStatus = 'draft' | 'published' | 'archived';

export interface AnnouncementAttachment {
  id: string;
  announcement_id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number;
  uploaded_at: string;
}

export interface CommunityAnnouncement {
  id: string;
  title: string;
  title_gu?: string | null;
  slug: string;
  short_description: string;
  short_description_gu?: string | null;
  content: string;
  content_gu?: string | null;
  category: AnnouncementCategory;
  featured_image: string | null;
  priority: AnnouncementPriority;
  status: AnnouncementStatus;
  show_on_homepage: boolean;
  display_order: number;
  published_at: string;
  expires_at: string | null;
  author_id: string | null;
  author_name: string | null;
  created_at: string;
  updated_at: string;
  attachments?: AnnouncementAttachment[];
}

export interface AnnouncementInput {
  title: string;
  title_gu?: string | null;
  slug?: string;
  short_description: string;
  short_description_gu?: string | null;
  content: string;
  content_gu?: string | null;
  category: string;
  featured_image?: string | null;
  priority?: AnnouncementPriority;
  status?: AnnouncementStatus;
  show_on_homepage?: boolean;
  display_order?: number;
  published_at?: string;
  expires_at?: string | null;
  author_name?: string | null;
  attachments?: Array<{
    file_name: string;
    file_url: string;
    file_type: string;
    file_size: number;
  }>;
}
