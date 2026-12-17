-- ==============================================================================
-- BHATIYA PARIVAR - yuva_committee_members SEED FILE
-- Dummy records ('Dummy Member 1', 'Dummy Member 2') have been removed so
-- sample/test data is not re-inserted into production Supabase tables.
-- ==============================================================================

DELETE FROM public.yuva_committee_members
WHERE lower(trim(email)) IN ('dummy1@example.com', 'dummy2@example.com')
   OR lower(trim(full_name)) IN ('dummy member 1', 'dummy member 2');
