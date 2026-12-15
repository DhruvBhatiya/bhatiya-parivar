-- ==============================================================================
-- BHATIYA PARIVAR - YUVA COMMITTEE MEMBERS TABLE (SUPABASE)
-- Additive migration: preserves all existing tables and data
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.yuva_committee_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    designation TEXT NOT NULL DEFAULT 'Member',
    mobile TEXT,
    email TEXT,
    joining_date DATE NOT NULL DEFAULT CURRENT_DATE,
    monthly_contribution NUMERIC(10, 2) NOT NULL DEFAULT 50.00 CHECK (monthly_contribution >= 0),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for search, filtering, and idempotent seeding
CREATE INDEX IF NOT EXISTS idx_yuva_committee_members_active_designation
    ON public.yuva_committee_members (is_active, designation);

CREATE INDEX IF NOT EXISTS idx_yuva_committee_members_full_name
    ON public.yuva_committee_members (full_name);

CREATE UNIQUE INDEX IF NOT EXISTS idx_yuva_committee_members_unique_email
    ON public.yuva_committee_members (lower(trim(email)))
    WHERE email IS NOT NULL AND trim(email) <> '';

-- Automatically update updated_at on row modification
CREATE OR REPLACE FUNCTION public.set_yuva_committee_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_yuva_committee_members_updated_at ON public.yuva_committee_members;
CREATE TRIGGER trg_yuva_committee_members_updated_at
    BEFORE UPDATE ON public.yuva_committee_members
    FOR EACH ROW EXECUTE FUNCTION public.set_yuva_committee_updated_at();

-- Row Level Security: Only authorized administrators can read/write private contact details
ALTER TABLE public.yuva_committee_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage yuva committee members" ON public.yuva_committee_members;
CREATE POLICY "Admins manage yuva committee members" ON public.yuva_committee_members
    FOR ALL USING (public.is_admin((select auth.uid())))
    WITH CHECK (public.is_admin((select auth.uid())));
