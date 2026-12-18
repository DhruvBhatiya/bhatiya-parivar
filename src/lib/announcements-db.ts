import {
  AnnouncementAttachment,
  AnnouncementInput,
  AnnouncementPriority,
  AnnouncementStatus,
  CommunityAnnouncement,
} from '@/types/announcements';
import { createAdminClient } from './supabase/admin';
import { createServerSupabaseClient } from './supabase/server';
import { isSupabaseConfigured } from './family-auth';

const PRIORITY_RANK: Record<AnnouncementPriority, number> = {
  urgent: 0,
  important: 1,
  normal: 2,
};

export function slugifyAnnouncementTitle(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `announcement-${Date.now()}`;
}

export function sortAnnouncementsForHomepage(
  items: CommunityAnnouncement[]
): CommunityAnnouncement[] {
  return [...items].sort((a, b) => {
    const pDiff =
      (PRIORITY_RANK[a.priority] ?? 2) - (PRIORITY_RANK[b.priority] ?? 2);
    if (pDiff !== 0) return pDiff;

    const orderDiff = (a.display_order ?? 0) - (b.display_order ?? 0);
    if (orderDiff !== 0) return orderDiff;

    return (
      new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );
  });
}

function isCurrentlyValid(a: CommunityAnnouncement, nowMs: number): boolean {
  if (a.status !== 'published') return false;
  const pubMs = new Date(a.published_at).getTime();
  if (Number.isNaN(pubMs) || pubMs > nowMs) return false;
  if (a.expires_at) {
    const expMs = new Date(a.expires_at).getTime();
    if (!Number.isNaN(expMs) && expMs <= nowMs) return false;
  }
  return true;
}

// -----------------------------------------------------------------------------
// PUBLIC QUERIES (Respects RLS via Server Supabase Client)
// -----------------------------------------------------------------------------

export async function getHomepageAnnouncements(): Promise<
  CommunityAnnouncement[]
> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  const nowIso = new Date().toISOString();

  const { data, error } = await supabase
    .from('community_announcements')
    .select(
      'id, title, title_gu, slug, short_description, short_description_gu, content, content_gu, category, featured_image, priority, status, show_on_homepage, display_order, published_at, expires_at, author_id, author_name, created_at, updated_at'
    )
    .eq('status', 'published')
    .eq('show_on_homepage', true)
    .lte('published_at', nowIso)
    .or(`expires_at.is.null,expires_at.gt.${nowIso}`);

  if (error) {
    console.error('Error fetching homepage announcements:', error.message);
    return [];
  }

  const nowMs = Date.now();
  const valid = ((data || []) as CommunityAnnouncement[]).filter((a) =>
    isCurrentlyValid(a, nowMs)
  );
  return sortAnnouncementsForHomepage(valid);
}

export async function getPublicAnnouncements(): Promise<
  CommunityAnnouncement[]
> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  const nowIso = new Date().toISOString();

  const { data, error } = await supabase
    .from('community_announcements')
    .select(
      'id, title, title_gu, slug, short_description, short_description_gu, content, content_gu, category, featured_image, priority, status, show_on_homepage, display_order, published_at, expires_at, author_id, author_name, created_at, updated_at'
    )
    .eq('status', 'published')
    .lte('published_at', nowIso)
    .or(`expires_at.is.null,expires_at.gt.${nowIso}`);

  if (error) {
    console.error('Error fetching public announcements:', error.message);
    return [];
  }

  const nowMs = Date.now();
  const valid = ((data || []) as CommunityAnnouncement[]).filter((a) =>
    isCurrentlyValid(a, nowMs)
  );
  return sortAnnouncementsForHomepage(valid);
}

export async function getPublicAnnouncementBySlug(slug: string): Promise<{
  announcement: CommunityAnnouncement | null;
  related: CommunityAnnouncement[];
}> {
  if (!isSupabaseConfigured()) return { announcement: null, related: [] };

  const supabase = await createServerSupabaseClient();
  const nowIso = new Date().toISOString();

  const { data, error } = await supabase
    .from('community_announcements')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .lte('published_at', nowIso)
    .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
    .maybeSingle();

  if (error || !data) {
    return { announcement: null, related: [] };
  }

  const announcement = data as CommunityAnnouncement;
  if (!isCurrentlyValid(announcement, Date.now())) {
    return { announcement: null, related: [] };
  }

  const [attachmentsRes, relatedRes] = await Promise.all([
    supabase
      .from('announcement_attachments')
      .select('*')
      .eq('announcement_id', announcement.id)
      .order('uploaded_at', { ascending: true }),
    supabase
      .from('community_announcements')
      .select(
        'id, title, title_gu, slug, short_description, short_description_gu, category, priority, status, published_at, expires_at, display_order'
      )
      .eq('status', 'published')
      .neq('id', announcement.id)
      .lte('published_at', nowIso)
      .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
      .order('published_at', { ascending: false })
      .limit(6),
  ]);

  announcement.attachments = (attachmentsRes.data ||
    []) as AnnouncementAttachment[];

  const relatedRaw = (relatedRes.data || []) as CommunityAnnouncement[];
  // Prioritize same category in related list
  const related = relatedRaw
    .sort((a, b) => {
      const aSame = a.category === announcement.category ? 0 : 1;
      const bSame = b.category === announcement.category ? 0 : 1;
      return aSame - bSame;
    })
    .slice(0, 4);

  return { announcement, related };
}

// -----------------------------------------------------------------------------
// ADMIN QUERIES & MUTATIONS (Admin session verified by caller)
// -----------------------------------------------------------------------------

export interface AdminAnnouncementFilters {
  search?: string;
  category?: string;
  status?: AnnouncementStatus | 'all';
  publishedDate?: string; // YYYY-MM-DD
}

export async function listAdminAnnouncements(
  filters: AdminAnnouncementFilters = {}
): Promise<CommunityAnnouncement[]> {
  if (!isSupabaseConfigured()) return [];

  const admin = createAdminClient();
  let query = admin
    .from('community_announcements')
    .select('*, announcement_attachments(*)')
    .order('created_at', { ascending: false });

  if (filters.category && filters.category !== 'all') {
    query = query.eq('category', filters.category);
  }
  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  let items = (data || []).map((row) => {
    const rec = row as CommunityAnnouncement & {
      announcement_attachments?: AnnouncementAttachment[];
    };
    return {
      ...rec,
      attachments: rec.announcement_attachments || [],
    };
  });

  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.short_description.toLowerCase().includes(q)
    );
  }

  if (filters.publishedDate) {
    items = items.filter((a) =>
      a.published_at.startsWith(filters.publishedDate!)
    );
  }

  return items;
}

async function ensureUniqueSlug(
  baseSlug: string,
  excludeId?: string
): Promise<string> {
  const admin = createAdminClient();
  let candidate = slugifyAnnouncementTitle(baseSlug);
  let suffix = 1;

  while (true) {
    let q = admin
      .from('community_announcements')
      .select('id')
      .eq('slug', candidate);
    if (excludeId) q = q.neq('id', excludeId);
    const { data } = await q.maybeSingle();
    if (!data) return candidate;
    suffix += 1;
    candidate = `${slugifyAnnouncementTitle(baseSlug)}-${suffix}`;
  }
}

export async function createAnnouncement(
  input: AnnouncementInput,
  authorId: string | null,
  authorName: string | null
): Promise<CommunityAnnouncement> {
  const admin = createAdminClient();
  const slug = await ensureUniqueSlug(input.slug || input.title);

  const { data, error } = await admin
    .from('community_announcements')
    .insert({
      title: input.title.trim(),
      title_gu: input.title_gu?.trim() || null,
      slug,
      short_description: input.short_description.trim(),
      short_description_gu: input.short_description_gu?.trim() || null,
      content: input.content.trim(),
      content_gu: input.content_gu?.trim() || null,
      category: input.category || 'General Community News',
      featured_image: input.featured_image || null,
      priority: input.priority || 'normal',
      status: input.status || 'draft',
      show_on_homepage: input.show_on_homepage ?? true,
      display_order: Number.isFinite(input.display_order)
        ? Number(input.display_order)
        : 0,
      published_at: input.published_at || new Date().toISOString(),
      expires_at: input.expires_at || null,
      author_id: authorId,
      author_name: input.author_name?.trim() || authorName || 'Bhatiya Parivar Admin',
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  const created = data as CommunityAnnouncement;

  if (input.attachments && input.attachments.length > 0) {
    const rows = input.attachments.map((att) => ({
      announcement_id: created.id,
      file_name: att.file_name,
      file_url: att.file_url,
      file_type: att.file_type,
      file_size: att.file_size,
    }));
    const { data: attData } = await admin
      .from('announcement_attachments')
      .insert(rows)
      .select('*');
    created.attachments = (attData || []) as AnnouncementAttachment[];
  } else {
    created.attachments = [];
  }

  return created;
}

export async function updateAnnouncement(
  id: string,
  input: Partial<AnnouncementInput>
): Promise<CommunityAnnouncement> {
  const admin = createAdminClient();
  const updates: Record<string, unknown> = {};

  if (input.title !== undefined) updates.title = input.title.trim();
  if (input.title_gu !== undefined) updates.title_gu = input.title_gu?.trim() || null;
  if (input.slug !== undefined) {
    updates.slug = await ensureUniqueSlug(
      input.slug || input.title || 'announcement',
      id
    );
  }
  if (input.short_description !== undefined) {
    updates.short_description = input.short_description.trim();
  }
  if (input.short_description_gu !== undefined) {
    updates.short_description_gu = input.short_description_gu?.trim() || null;
  }
  if (input.content !== undefined) updates.content = input.content.trim();
  if (input.content_gu !== undefined) updates.content_gu = input.content_gu?.trim() || null;
  if (input.category !== undefined) updates.category = input.category;
  if (input.featured_image !== undefined) {
    updates.featured_image = input.featured_image || null;
  }
  if (input.priority !== undefined) updates.priority = input.priority;
  if (input.status !== undefined) updates.status = input.status;
  if (input.show_on_homepage !== undefined) {
    updates.show_on_homepage = input.show_on_homepage;
  }
  if (input.display_order !== undefined) {
    updates.display_order = Number(input.display_order) || 0;
  }
  if (input.published_at !== undefined) {
    updates.published_at = input.published_at;
  }
  if (input.expires_at !== undefined) {
    updates.expires_at = input.expires_at || null;
  }
  if (input.author_name !== undefined) {
    updates.author_name = input.author_name?.trim() || null;
  }

  const { data, error } = await admin
    .from('community_announcements')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  if (input.attachments !== undefined) {
    await admin
      .from('announcement_attachments')
      .delete()
      .eq('announcement_id', id);

    if (input.attachments.length > 0) {
      const rows = input.attachments.map((att) => ({
        announcement_id: id,
        file_name: att.file_name,
        file_url: att.file_url,
        file_type: att.file_type,
        file_size: att.file_size,
      }));
      await admin.from('announcement_attachments').insert(rows);
    }
  }

  const { data: attData } = await admin
    .from('announcement_attachments')
    .select('*')
    .eq('announcement_id', id)
    .order('uploaded_at', { ascending: true });

  return {
    ...(data as CommunityAnnouncement),
    attachments: (attData || []) as AnnouncementAttachment[],
  };
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin
    .from('community_announcements')
    .delete()
    .eq('id', id);
  if (error) throw new Error(error.message);
}
