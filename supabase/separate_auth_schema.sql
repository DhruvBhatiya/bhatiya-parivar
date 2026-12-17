-- ==============================================================================
-- BHATIYA PARIVAR - SEPARATE FAMILY, YUVA COMMITTEE & ADMIN AUTH SCHEMA
-- Additive migration: preserves all existing tables, records & RLS policies
-- ==============================================================================

-- 1. Extend user_roles.role check constraint to include FAMILY_MEMBER and YUVA_COMMITTEE_MEMBER
DO $$
DECLARE
    constraint_name TEXT;
BEGIN
    SELECT con.conname INTO constraint_name
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'public'
      AND rel.relname = 'user_roles'
      AND con.contype = 'c';

    IF constraint_name IS NOT NULL THEN
        EXECUTE format('ALTER TABLE public.user_roles DROP CONSTRAINT %I', constraint_name);
    END IF;
END $$;

ALTER TABLE public.user_roles
    ADD CONSTRAINT user_roles_role_check
    CHECK (role IN (
        'SUPER_ADMIN',
        'COMMITTEE_ADMIN',
        'TREASURER',
        'SECRETARY',
        'YUVA_COMMITTEE_MEMBER',
        'FAMILY_MEMBER',
        'MEMBER'
    ));

-- 2. Add auth_user_id and registration_status to family_members
ALTER TABLE public.family_members
    ADD COLUMN IF NOT EXISTS auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS registration_status TEXT NOT NULL DEFAULT 'APPROVED'
        CHECK (registration_status IN ('PENDING', 'APPROVED', 'REJECTED'));

CREATE UNIQUE INDEX IF NOT EXISTS idx_family_members_auth_user_unique
    ON public.family_members (auth_user_id)
    WHERE auth_user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_family_members_reg_status
    ON public.family_members (registration_status);

-- 3. Add auth_user_id, profile_photo, address, registration_status to yuva_committee_members
ALTER TABLE public.yuva_committee_members
    ADD COLUMN IF NOT EXISTS auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS profile_photo TEXT,
    ADD COLUMN IF NOT EXISTS address TEXT,
    ADD COLUMN IF NOT EXISTS registration_status TEXT NOT NULL DEFAULT 'APPROVED'
        CHECK (registration_status IN ('PENDING', 'APPROVED', 'REJECTED'));

CREATE UNIQUE INDEX IF NOT EXISTS idx_yuva_committee_auth_user_unique
    ON public.yuva_committee_members (auth_user_id)
    WHERE auth_user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_yuva_committee_reg_status
    ON public.yuva_committee_members (registration_status);

-- 4. RLS policies for authenticated Family Members on their own record
DROP POLICY IF EXISTS "Family members can read own record" ON public.family_members;
CREATE POLICY "Family members can read own record" ON public.family_members
    FOR SELECT
    TO authenticated
    USING (auth_user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Family members can update own permitted record" ON public.family_members;
CREATE POLICY "Family members can update own permitted record" ON public.family_members
    FOR UPDATE
    TO authenticated
    USING (auth_user_id = (select auth.uid()))
    WITH CHECK (auth_user_id = (select auth.uid()));

-- 5. RLS policies for authenticated Yuva Committee Members on their own record
DROP POLICY IF EXISTS "Yuva committee members can read own record" ON public.yuva_committee_members;
CREATE POLICY "Yuva committee members can read own record" ON public.yuva_committee_members
    FOR SELECT
    TO authenticated
    USING (auth_user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Yuva committee members can update own record" ON public.yuva_committee_members;
CREATE POLICY "Yuva committee members can update own record" ON public.yuva_committee_members
    FOR UPDATE
    TO authenticated
    USING (auth_user_id = (select auth.uid()))
    WITH CHECK (auth_user_id = (select auth.uid()));
