-- ==============================================================================
-- BHATIYA PARIVAR - IDEMPOTENT SEED FOR yuva_committee_members
-- Safe to rerun: skips existing records based on normalized email or name+mobile
-- ==============================================================================

INSERT INTO public.yuva_committee_members (
    full_name,
    designation,
    mobile,
    email,
    monthly_contribution,
    is_active
)
SELECT
    v.full_name,
    v.designation,
    v.mobile,
    v.email,
    v.monthly_contribution,
    v.is_active
FROM (
    VALUES
        ('Dummy Member 1', 'President', '9999990001', 'dummy1@example.com', 50.00::NUMERIC(10,2), true),
        ('Dummy Member 2', 'Committee Member', '9999990002', 'dummy2@example.com', 50.00::NUMERIC(10,2), true)
) AS v(full_name, designation, mobile, email, monthly_contribution, is_active)
WHERE NOT EXISTS (
    SELECT 1 FROM public.yuva_committee_members m
    WHERE lower(trim(m.email)) = lower(trim(v.email))
       OR (lower(trim(m.full_name)) = lower(trim(v.full_name)) AND m.mobile = v.mobile)
);
