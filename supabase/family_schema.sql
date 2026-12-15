-- ==============================================================================
-- BHATIYA PARIVAR - FAMILY MEMBER MANAGEMENT & BULK IMPORT/EXPORT
-- Supabase PostgreSQL Relational Schema, RLS Policies, Triggers & Storage
-- Additive migration: preserves all existing Yuva Committee & Event tables
-- ==============================================================================

-- 1. FAMILIES TABLE
CREATE TABLE IF NOT EXISTS public.families (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_code TEXT UNIQUE NOT NULL, -- e.g. BP-0001
    family_name TEXT NOT NULL,
    family_head_member_id UUID, -- FK added after family_members table exists
    family_head_name TEXT NOT NULL,
    primary_contact TEXT NOT NULL,
    alternate_contact TEXT,
    email TEXT,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'Gujarat',
    postal_code TEXT,
    family_photo TEXT,
    description TEXT,
    registration_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    is_public BOOLEAN NOT NULL DEFAULT true,
    created_by TEXT NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. FAMILY MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.family_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
    member_code TEXT UNIQUE NOT NULL, -- e.g. BP-0001-01
    full_name TEXT NOT NULL,
    relationship_to_head TEXT NOT NULL,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('Male', 'Female', 'Other') OR gender IS NULL),
    mobile TEXT,
    email TEXT,
    marital_status TEXT CHECK (marital_status IN ('Single', 'Married', 'Widowed', 'Divorced', 'Other') OR marital_status IS NULL),
    occupation TEXT,
    education TEXT,
    address TEXT,
    profile_photo TEXT,
    member_role TEXT NOT NULL DEFAULT 'Member' CHECK (member_role IN ('Family Head', 'Member')),
    community_status TEXT NOT NULL DEFAULT 'Active' CHECK (community_status IN ('Active', 'Inactive', 'Youth', 'Senior')),
    linked_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL, -- Optional future link to Yuva/Auth profile
    is_public BOOLEAN NOT NULL DEFAULT false,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Link family_head_member_id back to family_members
DO $$ BEGIN
    ALTER TABLE public.families
        ADD CONSTRAINT fk_families_head_member
        FOREIGN KEY (family_head_member_id)
        REFERENCES public.family_members(id)
        ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 3. FAMILY DIRECTORY SETTINGS TABLE (Admin-controlled public directory)
CREATE TABLE IF NOT EXISTS public.family_directory_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    public_directory_enabled BOOLEAN NOT NULL DEFAULT false,
    show_city_filter BOOLEAN NOT NULL DEFAULT true,
    show_member_count BOOLEAN NOT NULL DEFAULT true,
    updated_by TEXT NOT NULL DEFAULT 'ADMIN',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.family_directory_settings (public_directory_enabled, show_city_filter, show_member_count)
SELECT false, true, true
WHERE NOT EXISTS (SELECT 1 FROM public.family_directory_settings);

-- 4. INDEXES FOR PERFORMANCE & UNIQUENESS
CREATE INDEX IF NOT EXISTS idx_families_code ON public.families(family_code);
CREATE INDEX IF NOT EXISTS idx_families_name ON public.families(family_name);
CREATE INDEX IF NOT EXISTS idx_families_city ON public.families(city);
CREATE INDEX IF NOT EXISTS idx_families_status ON public.families(status);
CREATE INDEX IF NOT EXISTS idx_families_contact ON public.families(primary_contact);

CREATE INDEX IF NOT EXISTS idx_family_members_family_id ON public.family_members(family_id);
CREATE INDEX IF NOT EXISTS idx_family_members_code ON public.family_members(member_code);
CREATE INDEX IF NOT EXISTS idx_family_members_role ON public.family_members(member_role);
CREATE INDEX IF NOT EXISTS idx_family_members_status ON public.family_members(status);
CREATE INDEX IF NOT EXISTS idx_family_members_linked_profile ON public.family_members(linked_profile_id);

-- Prevent accidental duplicate member within same family (same normalized name + DOB when DOB is present)
CREATE UNIQUE INDEX IF NOT EXISTS idx_family_members_unique_identity
    ON public.family_members(family_id, lower(trim(full_name)), date_of_birth)
    WHERE date_of_birth IS NOT NULL;

-- 5. UPDATED_AT TRIGGERS
CREATE OR REPLACE FUNCTION public.set_family_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS trg_families_updated_at ON public.families;
CREATE TRIGGER trg_families_updated_at
    BEFORE UPDATE ON public.families
    FOR EACH ROW EXECUTE FUNCTION public.set_family_updated_at();

DROP TRIGGER IF EXISTS trg_family_members_updated_at ON public.family_members;
CREATE TRIGGER trg_family_members_updated_at
    BEFORE UPDATE ON public.family_members
    FOR EACH ROW EXECUTE FUNCTION public.set_family_updated_at();

-- 6. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_directory_settings ENABLE ROW LEVEL SECURITY;

-- Families: Admins have full access
DROP POLICY IF EXISTS "Admins manage all families" ON public.families;
CREATE POLICY "Admins manage all families" ON public.families
    FOR ALL USING (public.is_admin(auth.uid()))
    WITH CHECK (public.is_admin(auth.uid()));

-- Family Members: Admins have full access; NO public direct access to private member records
DROP POLICY IF EXISTS "Admins manage all family members" ON public.family_members;
CREATE POLICY "Admins manage all family members" ON public.family_members
    FOR ALL USING (public.is_admin(auth.uid()))
    WITH CHECK (public.is_admin(auth.uid()));

-- Directory Settings: Public can read toggle; Admins can update
DROP POLICY IF EXISTS "Public read directory settings" ON public.family_directory_settings;
CREATE POLICY "Public read directory settings" ON public.family_directory_settings
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage directory settings" ON public.family_directory_settings;
CREATE POLICY "Admins manage directory settings" ON public.family_directory_settings
    FOR ALL USING (public.is_admin(auth.uid()))
    WITH CHECK (public.is_admin(auth.uid()));

-- 7. SUPABASE STORAGE BUCKET (Private bucket for family & member photos)
INSERT INTO storage.buckets (id, name, public)
VALUES ('family-profiles', 'family-profiles', false)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS policies for family-profiles bucket
DROP POLICY IF EXISTS "Admins upload family profile photos" ON storage.objects;
CREATE POLICY "Admins upload family profile photos" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'family-profiles' AND public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins update family profile photos" ON storage.objects;
CREATE POLICY "Admins update family profile photos" ON storage.objects
    FOR UPDATE TO authenticated
    USING (bucket_id = 'family-profiles' AND public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins delete family profile photos" ON storage.objects;
CREATE POLICY "Admins delete family profile photos" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'family-profiles' AND public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins read family profile photos" ON storage.objects;
CREATE POLICY "Admins read family profile photos" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'family-profiles' AND public.is_admin(auth.uid()));
