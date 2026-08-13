-- ============================================
-- Change 1: Lock down public access
-- Run this once in your Supabase SQL Editor (the table already exists —
-- this just removes the public read/insert/update policies from it).
-- ============================================

drop policy if exists "public read" on leads;
drop policy if exists "public insert" on leads;
drop policy if exists "public update" on leads;

-- RLS stays enabled with no policies = default deny for anon/authenticated.
-- Confirm it's locked:
--   select * from pg_policies where tablename = 'leads';
-- should return zero rows.
