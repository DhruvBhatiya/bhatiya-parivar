-- ==============================================================================
-- BHATIYA PARIVAR - JOBS & GOVERNMENT NOTIFICATION SYNC MODULE
-- Additive migration: preserves all existing tables and RLS policies
-- ==============================================================================

-- 1. JOBS TABLE
CREATE TABLE IF NOT EXISTS public.jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL CHECK (category IN ('government', 'private')),
    department_name TEXT,
    company_name TEXT,
    company_logo TEXT,
    description TEXT NOT NULL,
    qualification TEXT,
    experience TEXT,
    required_skills TEXT[] NOT NULL DEFAULT '{}',
    salary_min NUMERIC(12, 2) CHECK (salary_min IS NULL OR salary_min >= 0),
    salary_max NUMERIC(12, 2) CHECK (salary_max IS NULL OR salary_max >= 0),
    salary_currency TEXT NOT NULL DEFAULT 'INR',
    location TEXT NOT NULL DEFAULT 'Gujarat',
    work_mode TEXT CHECK (work_mode IN ('Office', 'Remote', 'Hybrid') OR work_mode IS NULL),
    employment_type TEXT NOT NULL DEFAULT 'Full-time'
        CHECK (employment_type IN ('Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary', 'Regular')),
    vacancies INTEGER CHECK (vacancies IS NULL OR vacancies >= 0),
    application_email TEXT,
    application_url TEXT,
    notification_url TEXT,
    contact_info TEXT,
    application_instructions TEXT,
    application_start_date DATE,
    application_deadline DATE,
    source_name TEXT,
    source_url TEXT,
    source_job_id TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'closed', 'expired')),
    admin_edited BOOLEAN NOT NULL DEFAULT false,
    posted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by TEXT NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. JOB SYNC LOGS TABLE
CREATE TABLE IF NOT EXISTS public.job_sync_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_name TEXT NOT NULL,
    sync_status TEXT NOT NULL CHECK (sync_status IN ('SUCCESS', 'PARTIAL', 'FAILED', 'SKIPPED')),
    total_fetched INTEGER NOT NULL DEFAULT 0,
    total_imported INTEGER NOT NULL DEFAULT 0,
    total_updated INTEGER NOT NULL DEFAULT 0,
    total_duplicates INTEGER NOT NULL DEFAULT 0,
    error_message TEXT,
    triggered_by TEXT NOT NULL DEFAULT 'MANUAL',
    synced_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. JOB SYNC SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.job_sync_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ojas_enabled BOOLEAN NOT NULL DEFAULT true,
    ojas_url TEXT NOT NULL DEFAULT 'https://ojas.gujarat.gov.in/',
    maru_gujarat_enabled BOOLEAN NOT NULL DEFAULT true,
    maru_gujarat_feed_url TEXT NOT NULL DEFAULT 'https://www.marugujarat.in/feed/',
    auto_publish_imported BOOLEAN NOT NULL DEFAULT false,
    sync_frequency TEXT NOT NULL DEFAULT 'TWICE_DAILY' CHECK (sync_frequency IN ('DAILY', 'TWICE_DAILY', 'MANUAL')),
    last_successful_sync_at TIMESTAMPTZ,
    updated_by TEXT NOT NULL DEFAULT 'ADMIN',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.job_sync_settings (
    ojas_enabled,
    ojas_url,
    maru_gujarat_enabled,
    maru_gujarat_feed_url,
    auto_publish_imported,
    sync_frequency
)
SELECT
    true,
    'https://ojas.gujarat.gov.in/',
    true,
    'https://www.marugujarat.in/feed/',
    false,
    'TWICE_DAILY'
WHERE NOT EXISTS (SELECT 1 FROM public.job_sync_settings);

-- 4. INDEXES & UNIQUE CONSTRAINTS
CREATE INDEX IF NOT EXISTS idx_jobs_status_posted
    ON public.jobs (status, posted_at DESC);

CREATE INDEX IF NOT EXISTS idx_jobs_category_status
    ON public.jobs (category, status);

CREATE INDEX IF NOT EXISTS idx_jobs_deadline
    ON public.jobs (application_deadline)
    WHERE application_deadline IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_jobs_location
    ON public.jobs (location);

CREATE UNIQUE INDEX IF NOT EXISTS idx_jobs_source_job_id_unique
    ON public.jobs (source_name, source_job_id)
    WHERE source_job_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_jobs_source_url_unique
    ON public.jobs (source_url)
    WHERE source_url IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_job_sync_logs_synced_at
    ON public.job_sync_logs (synced_at DESC);

CREATE INDEX IF NOT EXISTS idx_job_sync_logs_source
    ON public.job_sync_logs (source_name, synced_at DESC);

-- 5. UPDATED_AT TRIGGERS
DROP TRIGGER IF EXISTS trg_jobs_updated_at ON public.jobs;
CREATE TRIGGER trg_jobs_updated_at
    BEFORE UPDATE ON public.jobs
    FOR EACH ROW EXECUTE FUNCTION public.set_family_updated_at();

DROP TRIGGER IF EXISTS trg_job_sync_settings_updated_at ON public.job_sync_settings;
CREATE TRIGGER trg_job_sync_settings_updated_at
    BEFORE UPDATE ON public.job_sync_settings
    FOR EACH ROW EXECUTE FUNCTION public.set_family_updated_at();

-- 6. ROW LEVEL SECURITY (with InitPlan optimization)
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_sync_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.jobs TO anon, authenticated;
GRANT ALL ON public.jobs TO authenticated;
GRANT ALL ON public.job_sync_logs TO authenticated;
GRANT ALL ON public.job_sync_settings TO authenticated;

-- Public users can read published, non-expired jobs; admins can read all jobs
DROP POLICY IF EXISTS "Public read published non-expired jobs" ON public.jobs;
DROP POLICY IF EXISTS "Admins manage all jobs" ON public.jobs;
DROP POLICY IF EXISTS "Public or admin read jobs" ON public.jobs;
CREATE POLICY "Public or admin read jobs" ON public.jobs
    FOR SELECT
    TO anon, authenticated
    USING (
        (
            status = 'published'
            AND (application_deadline IS NULL OR application_deadline >= CURRENT_DATE)
        )
        OR public.is_admin((select auth.uid()))
    );

-- Admins have full write control over jobs
DROP POLICY IF EXISTS "Admins insert jobs" ON public.jobs;
CREATE POLICY "Admins insert jobs" ON public.jobs
    FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin((select auth.uid())));

DROP POLICY IF EXISTS "Admins update jobs" ON public.jobs;
CREATE POLICY "Admins update jobs" ON public.jobs
    FOR UPDATE
    TO authenticated
    USING (public.is_admin((select auth.uid())))
    WITH CHECK (public.is_admin((select auth.uid())));

DROP POLICY IF EXISTS "Admins delete jobs" ON public.jobs;
CREATE POLICY "Admins delete jobs" ON public.jobs
    FOR DELETE
    TO authenticated
    USING (public.is_admin((select auth.uid())));

-- Only Admins can view/manage sync logs
DROP POLICY IF EXISTS "Admins manage job sync logs" ON public.job_sync_logs;
CREATE POLICY "Admins manage job sync logs" ON public.job_sync_logs
    FOR ALL
    TO authenticated
    USING (public.is_admin((select auth.uid())))
    WITH CHECK (public.is_admin((select auth.uid())));

-- Only Admins can view/manage sync settings
DROP POLICY IF EXISTS "Admins manage job sync settings" ON public.job_sync_settings;
CREATE POLICY "Admins manage job sync settings" ON public.job_sync_settings
    FOR ALL
    TO authenticated
    USING (public.is_admin((select auth.uid())))
    WITH CHECK (public.is_admin((select auth.uid())));
