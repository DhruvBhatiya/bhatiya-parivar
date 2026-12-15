-- ==============================================================================
-- BHATIYA PARIVAR - AUTOMATIC BIRTHDAY WISHES & NOTIFICATIONS
-- Additive migration: preserves all existing tables and RLS policies
-- ==============================================================================

-- 1. BIRTHDAY SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.birthday_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wishes_enabled BOOLEAN NOT NULL DEFAULT true,
    email_enabled BOOLEAN NOT NULL DEFAULT false,
    whatsapp_enabled BOOLEAN NOT NULL DEFAULT false,
    custom_message TEXT NOT NULL DEFAULT 'Happy Birthday! 🎂 Wishing you happiness, good health, success and prosperity. May your year ahead be filled with wonderful moments. With love, Bhatiya Parivar.',
    notification_time TEXT NOT NULL DEFAULT '08:00',
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    updated_by TEXT NOT NULL DEFAULT 'ADMIN',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.birthday_settings (wishes_enabled, email_enabled, whatsapp_enabled, notification_time, timezone)
SELECT true, false, false, '08:00', 'Asia/Kolkata'
WHERE NOT EXISTS (SELECT 1 FROM public.birthday_settings);

-- 2. BIRTHDAY NOTIFICATIONS HISTORY TABLE
CREATE TABLE IF NOT EXISTS public.birthday_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_member_id UUID NOT NULL REFERENCES public.family_members(id) ON DELETE CASCADE,
    birthday_date DATE NOT NULL,
    notification_type TEXT NOT NULL CHECK (notification_type IN ('WEBSITE', 'EMAIL', 'WHATSAPP')),
    delivery_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (delivery_status IN ('PENDING', 'SENT', 'FAILED')),
    sent_at TIMESTAMPTZ,
    error_details TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_birthday_notification_member_date_type UNIQUE (family_member_id, birthday_date, notification_type)
);

-- Indexes for FK & history queries
CREATE INDEX IF NOT EXISTS idx_birthday_notifications_member_id
    ON public.birthday_notifications (family_member_id);

CREATE INDEX IF NOT EXISTS idx_birthday_notifications_date_status
    ON public.birthday_notifications (birthday_date DESC, delivery_status);

-- Updated_at trigger
DROP TRIGGER IF EXISTS trg_birthday_notifications_updated_at ON public.birthday_notifications;
CREATE TRIGGER trg_birthday_notifications_updated_at
    BEFORE UPDATE ON public.birthday_notifications
    FOR EACH ROW EXECUTE FUNCTION public.set_family_updated_at();

-- 3. ROW LEVEL SECURITY (with InitPlan optimization)
ALTER TABLE public.birthday_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.birthday_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read birthday settings" ON public.birthday_settings;
CREATE POLICY "Public read birthday settings" ON public.birthday_settings
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins insert birthday settings" ON public.birthday_settings;
CREATE POLICY "Admins insert birthday settings" ON public.birthday_settings
    FOR INSERT WITH CHECK (public.is_admin((select auth.uid())));

DROP POLICY IF EXISTS "Admins update birthday settings" ON public.birthday_settings;
CREATE POLICY "Admins update birthday settings" ON public.birthday_settings
    FOR UPDATE USING (public.is_admin((select auth.uid())))
    WITH CHECK (public.is_admin((select auth.uid())));

DROP POLICY IF EXISTS "Admins delete birthday settings" ON public.birthday_settings;
CREATE POLICY "Admins delete birthday settings" ON public.birthday_settings
    FOR DELETE USING (public.is_admin((select auth.uid())));

DROP POLICY IF EXISTS "Admins manage birthday notifications" ON public.birthday_notifications;
CREATE POLICY "Admins manage birthday notifications" ON public.birthday_notifications
    FOR ALL USING (public.is_admin((select auth.uid())))
    WITH CHECK (public.is_admin((select auth.uid())));
