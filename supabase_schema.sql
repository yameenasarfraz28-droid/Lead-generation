-- ============================================
-- AI LEAD ENGINE — Supabase Schema
-- Run this in Supabase SQL Editor (one paste)
-- ============================================

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  website text,
  industry text not null default 'dental',
  location text not null default 'Hannover',
  phone text,
  email text,

  -- AI analysis results
  score int,                          -- 0-100
  score_tier text,                    -- 'excellent' | 'good' | 'possible' | 'ignore'
  ai_summary text,                    -- why this score
  pain_points text[],                 -- array of detected gaps
  recommended_service text,           -- what to pitch them
  personalized_pitch text,            -- generated outreach message

  status text not null default 'new', -- 'new' | 'contacted' | 'replied' | 'won' | 'lost'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_leads_score on leads (score desc);
create index if not exists idx_leads_status on leads (status);
create index if not exists idx_leads_tier on leads (score_tier);

-- auto-update updated_at
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_leads_updated_at on leads;
create trigger trg_leads_updated_at
  before update on leads
  for each row execute function set_updated_at();

-- Row Level Security — locked down.
-- Nothing in the app calls Supabase from the browser anymore (the anon key
-- shipped in the JS bundle would otherwise let anyone query this table
-- directly). This table is now only reachable from:
--   1. The Supabase dashboard (your own login), or
--   2. A server-side function using the service_role key (bypasses RLS) —
--      not currently used, but this is where you'd wire up real
--      persistence later without exposing anything to visitors.
alter table leads enable row level security;

drop policy if exists "public read" on leads;
drop policy if exists "public insert" on leads;
drop policy if exists "public update" on leads;
-- No policies created = default deny for the anon/authenticated roles.
