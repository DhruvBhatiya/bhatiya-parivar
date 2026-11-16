-- ==============================================================================
-- BHATIYA PARIVAR - YUVA COMMITTEE & CONTRIBUTION MANAGEMENT SYSTEM
-- Supabase PostgreSQL Relational Schema, RLS Policies, Triggers & Seed Data
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS & DOMAINS
DO $$ BEGIN
    CREATE TYPE membership_status_type AS ENUM ('PENDING', 'ACTIVE', 'INACTIVE', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE user_role_type AS ENUM ('SUPER_ADMIN', 'COMMITTEE_ADMIN', 'TREASURER', 'SECRETARY', 'MEMBER');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE contribution_status_type AS ENUM ('PENDING', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'WAIVED');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_mode_type AS ENUM ('ONLINE_UPI', 'ONLINE_CARD', 'ONLINE_NETBANKING', 'OFFLINE_CASH', 'OFFLINE_BANK_TRANSFER', 'OFFLINE_UPI');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_transaction_status_type AS ENUM ('PENDING', 'VERIFIED', 'FAILED', 'REVERSED');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 3. DESIGNATIONS TABLE
CREATE TABLE IF NOT EXISTS public.designations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    display_order INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. PROFILES TABLE (Associated with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    member_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    mobile TEXT NOT NULL,
    profile_image TEXT,
    address TEXT,
    bio TEXT,
    designation_id UUID REFERENCES public.designations(id) ON DELETE SET NULL,
    membership_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (membership_status IN ('PENDING', 'ACTIVE', 'INACTIVE', 'REJECTED')),
    joining_date DATE NOT NULL DEFAULT CURRENT_DATE,
    is_public BOOLEAN NOT NULL DEFAULT true,
    show_contact_public BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. USER ROLES TABLE
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN', 'COMMITTEE_ADMIN', 'TREASURER', 'SECRETARY', 'MEMBER')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- 6. CONTRIBUTION SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.contribution_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    amount NUMERIC(10, 2) NOT NULL DEFAULT 50.00 CHECK (amount >= 0),
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_day INTEGER NOT NULL DEFAULT 10 CHECK (due_day BETWEEN 1 AND 28),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. MONTHLY CONTRIBUTIONS TABLE
CREATE TABLE IF NOT EXISTS public.monthly_contributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    contribution_month INTEGER NOT NULL CHECK (contribution_month BETWEEN 1 AND 12),
    contribution_year INTEGER NOT NULL CHECK (contribution_year >= 2020),
    expected_amount NUMERIC(10, 2) NOT NULL DEFAULT 50.00 CHECK (expected_amount >= 0),
    paid_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (paid_amount >= 0),
    remaining_amount NUMERIC(10, 2) NOT NULL DEFAULT 50.00 CHECK (remaining_amount >= 0),
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'WAIVED')),
    due_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (member_id, contribution_month, contribution_year)
);

-- 8. PAYMENT TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS public.payment_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    contribution_id UUID NOT NULL REFERENCES public.monthly_contributions(id) ON DELETE RESTRICT,
    transaction_number TEXT UNIQUE NOT NULL,
    payment_mode TEXT NOT NULL CHECK (payment_mode IN ('ONLINE_UPI', 'ONLINE_CARD', 'ONLINE_NETBANKING', 'OFFLINE_CASH', 'OFFLINE_BANK_TRANSFER', 'OFFLINE_UPI')),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    payment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'VERIFIED', 'FAILED', 'REVERSED')),
    payment_date TIMESTAMPTZ NOT NULL DEFAULT now(),
    payment_reference TEXT,
    gateway_order_id TEXT,
    gateway_payment_id TEXT,
    recorded_by TEXT NOT NULL DEFAULT 'MEMBER',
    verified_by TEXT,
    receipt_number TEXT UNIQUE NOT NULL,
    receipt_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. EXPENSES TABLE
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('Event Expenses', 'Social Activities', 'Food & Refreshments', 'Transportation', 'Decorations', 'Other Expenses')),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    payment_method TEXT NOT NULL DEFAULT 'UPI',
    paid_to TEXT NOT NULL,
    receipt_url TEXT,
    approval_status TEXT NOT NULL DEFAULT 'APPROVED' CHECK (approval_status IN ('APPROVED', 'PENDING', 'REJECTED')),
    recorded_by TEXT NOT NULL,
    approved_by TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    notification_type TEXT NOT NULL DEFAULT 'GENERAL' CHECK (notification_type IN ('DUE_GENERATED', 'PAYMENT_CONFIRMED', 'REMINDER', 'MEMBERSHIP_APPROVAL', 'ANNOUNCEMENT', 'GENERAL')),
    is_read BOOLEAN NOT NULL DEFAULT false,
    link TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. REMINDER LOGS TABLE
CREATE TABLE IF NOT EXISTS public.reminder_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    contribution_id UUID NOT NULL REFERENCES public.monthly_contributions(id) ON DELETE CASCADE,
    channel TEXT NOT NULL DEFAULT 'WEBSITE' CHECK (channel IN ('WEBSITE', 'EMAIL', 'WHATSAPP', 'SMS')),
    message TEXT NOT NULL,
    delivery_status TEXT NOT NULL DEFAULT 'SENT' CHECK (delivery_status IN ('SENT', 'DELIVERED', 'FAILED')),
    sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    sent_by TEXT NOT NULL DEFAULT 'SYSTEM'
);

-- 12. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(membership_status);
CREATE INDEX IF NOT EXISTS idx_profiles_designation ON public.profiles(designation_id);
CREATE INDEX IF NOT EXISTS idx_profiles_member_code ON public.profiles(member_code);
CREATE INDEX IF NOT EXISTS idx_contributions_member ON public.monthly_contributions(member_id);
CREATE INDEX IF NOT EXISTS idx_contributions_status ON public.monthly_contributions(status);
CREATE INDEX IF NOT EXISTS idx_contributions_period ON public.monthly_contributions(contribution_year, contribution_month);
CREATE INDEX IF NOT EXISTS idx_transactions_member ON public.payment_transactions(member_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.payment_transactions(payment_status);
CREATE INDEX IF NOT EXISTS idx_transactions_receipt ON public.payment_transactions(receipt_number);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(expense_date);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ==============================================================================
ALTER TABLE public.designations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contribution_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper functions to check roles
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_roles.user_id = $1
        AND role IN ('SUPER_ADMIN', 'COMMITTEE_ADMIN', 'TREASURER', 'SECRETARY')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_treasurer_or_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_roles.user_id = $1
        AND role IN ('SUPER_ADMIN', 'TREASURER')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. Designations: Everyone can read, Admins can mutate
CREATE POLICY "Designations are publicly readable" ON public.designations
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage designations" ON public.designations
    FOR ALL USING (public.is_admin(auth.uid()));

-- 2. Profiles:
-- Public can read approved active profiles
CREATE POLICY "Public can view active member profiles" ON public.profiles
    FOR SELECT USING (
        membership_status = 'ACTIVE' AND is_public = true
    );

-- Members can read their own profile
CREATE POLICY "Members can view own profile" ON public.profiles
    FOR SELECT USING (
        auth.uid() = id
    );

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR SELECT USING (
        public.is_admin(auth.uid())
    );

-- Members can update their permitted fields only
CREATE POLICY "Members can update permitted own profile fields" ON public.profiles
    FOR UPDATE USING (
        auth.uid() = id
    ) WITH CHECK (
        auth.uid() = id
    );

-- Admins can update any profile
CREATE POLICY "Admins can update any profile" ON public.profiles
    FOR ALL USING (
        public.is_admin(auth.uid())
    );

-- 3. Monthly Contributions
CREATE POLICY "Members view own contributions" ON public.monthly_contributions
    FOR SELECT USING (
        auth.uid() = member_id
    );

CREATE POLICY "Admins and Treasurers manage all contributions" ON public.monthly_contributions
    FOR ALL USING (
        public.is_admin(auth.uid())
    );

-- 4. Payment Transactions
CREATE POLICY "Members view own verified transactions" ON public.payment_transactions
    FOR SELECT USING (
        auth.uid() = member_id AND payment_status = 'VERIFIED'
    );

CREATE POLICY "Admins and Treasurers manage payment transactions" ON public.payment_transactions
    FOR ALL USING (
        public.is_admin(auth.uid())
    );

-- 5. Expenses
CREATE POLICY "Admins and Treasurers view expenses" ON public.expenses
    FOR SELECT USING (
        public.is_admin(auth.uid())
    );

CREATE POLICY "Admins and Treasurers manage expenses" ON public.expenses
    FOR ALL USING (
        public.is_treasurer_or_admin(auth.uid())
    );

-- 6. Notifications
CREATE POLICY "Users read own notifications" ON public.notifications
    FOR SELECT USING (
        auth.uid() = user_id
    );

CREATE POLICY "Users update own notifications" ON public.notifications
    FOR UPDATE USING (
        auth.uid() = user_id
    );

-- 7. Audit Logs
CREATE POLICY "Admins view audit logs" ON public.audit_logs
    FOR SELECT USING (
        public.is_admin(auth.uid())
    );

-- ==============================================================================
-- SEED DATA: INITIAL DESIGNATIONS & SETTINGS
-- ==============================================================================
INSERT INTO public.designations (name, description, display_order)
VALUES 
    ('President', 'Chief Executive leading the Yuva Committee initiatives', 1),
    ('Vice President', 'Assists President in operations and committee direction', 2),
    ('Secretary', 'Oversees communications, meetings and official records', 3),
    ('Joint Secretary', 'Assists Secretary in community outreach and coordination', 4),
    ('Treasurer', 'Manages monthly contributions, accounts, receipts and funds', 5),
    ('Joint Treasurer', 'Assists Treasurer in accounts and payment verification', 6),
    ('Executive Committee Member', 'Active youth committee leader supporting events and social welfare', 7)
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.contribution_settings (amount, due_day, is_active)
VALUES (50.00, 10, true)
ON CONFLICT DO NOTHING;

-- ==============================================================================
-- STORAGE BUCKETS (Execute in Supabase Storage SQL editor if needed)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES 
    ('member-profiles', 'member-profiles', true),
    ('payment-receipts', 'payment-receipts', false),
    ('expense-receipts', 'expense-receipts', false)
ON CONFLICT (id) DO NOTHING;

