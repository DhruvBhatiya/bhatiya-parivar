-- ==============================================================================
-- BHATIYA PARIVAR - COMMUNITY ANNOUNCEMENT / NOTICE BOARD SCHEMA
-- ==============================================================================

-- 1. COMMUNITY ANNOUNCEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.community_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    short_description TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General Community News',
    featured_image TEXT,
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'important', 'urgent')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    show_on_homepage BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ,
    author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    author_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. ANNOUNCEMENT ATTACHMENTS TABLE
CREATE TABLE IF NOT EXISTS public.announcement_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    announcement_id UUID NOT NULL REFERENCES public.community_announcements(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT NOT NULL DEFAULT 0,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. INDEXES
CREATE INDEX IF NOT EXISTS idx_community_announcements_slug
    ON public.community_announcements (slug);

CREATE INDEX IF NOT EXISTS idx_community_announcements_homepage
    ON public.community_announcements (status, show_on_homepage, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_community_announcements_category
    ON public.community_announcements (category);

CREATE INDEX IF NOT EXISTS idx_announcement_attachments_announcement_id
    ON public.announcement_attachments (announcement_id);

-- 4. UPDATED_AT TRIGGER
DROP TRIGGER IF EXISTS trg_community_announcements_updated_at ON public.community_announcements;
CREATE TRIGGER trg_community_announcements_updated_at
    BEFORE UPDATE ON public.community_announcements
    FOR EACH ROW EXECUTE FUNCTION public.set_family_updated_at();

-- 5. ROW LEVEL SECURITY
ALTER TABLE public.community_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcement_attachments ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.community_announcements TO anon, authenticated;
GRANT SELECT ON public.announcement_attachments TO anon, authenticated;

DROP POLICY IF EXISTS "Public read published valid announcements" ON public.community_announcements;
CREATE POLICY "Public read published valid announcements" ON public.community_announcements
    FOR SELECT
    TO anon, authenticated
    USING (
        status = 'published'
        AND published_at <= now()
        AND (expires_at IS NULL OR expires_at > now())
    );

DROP POLICY IF EXISTS "Admins manage all announcements" ON public.community_announcements;
CREATE POLICY "Admins manage all announcements" ON public.community_announcements
    FOR ALL
    TO authenticated
    USING (public.is_admin((select auth.uid())))
    WITH CHECK (public.is_admin((select auth.uid())));

DROP POLICY IF EXISTS "Public read attachments of visible announcements" ON public.announcement_attachments;
CREATE POLICY "Public read attachments of visible announcements" ON public.announcement_attachments
    FOR SELECT
    TO anon, authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.community_announcements a
            WHERE a.id = announcement_id
              AND a.status = 'published'
              AND a.published_at <= now()
              AND (a.expires_at IS NULL OR a.expires_at > now())
        )
    );

DROP POLICY IF EXISTS "Admins manage all announcement attachments" ON public.announcement_attachments;
CREATE POLICY "Admins manage all announcement attachments" ON public.announcement_attachments
    FOR ALL
    TO authenticated
    USING (public.is_admin((select auth.uid())))
    WITH CHECK (public.is_admin((select auth.uid())));

-- 6. STORAGE BUCKET FOR ANNOUNCEMENT MEDIA
INSERT INTO storage.buckets (id, name, public)
VALUES ('announcement-media', 'announcement-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read announcement media" ON storage.objects;
CREATE POLICY "Public read announcement media" ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'announcement-media');

DROP POLICY IF EXISTS "Admins insert announcement media" ON storage.objects;
CREATE POLICY "Admins insert announcement media" ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'announcement-media' AND public.is_admin((select auth.uid())));

DROP POLICY IF EXISTS "Admins update announcement media" ON storage.objects;
CREATE POLICY "Admins update announcement media" ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (bucket_id = 'announcement-media' AND public.is_admin((select auth.uid())))
    WITH CHECK (bucket_id = 'announcement-media' AND public.is_admin((select auth.uid())));

DROP POLICY IF EXISTS "Admins delete announcement media" ON storage.objects;
CREATE POLICY "Admins delete announcement media" ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'announcement-media' AND public.is_admin((select auth.uid())));
