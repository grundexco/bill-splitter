-- Bill Splitter: saved split history
-- Run this whole file once in Supabase → SQL Editor. It is safe to run again.

-- 1. The table ---------------------------------------------------------------
create table if not exists public.splits (
  id               uuid primary key default gen_random_uuid(),
  -- Who saved it. Filled in automatically from the signed-in user.
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  note             text check (note is null or char_length(note) <= 80),
  -- Money is stored in whole cents, exactly as the app calculates it.
  bill_cents       integer not null check (bill_cents > 0),
  tip_percent      numeric(5, 2) not null check (tip_percent between 0 and 100),
  people           integer not null check (people between 1 and 50),
  tip_cents        integer not null check (tip_cents >= 0),
  total_cents      integer not null check (total_cents = bill_cents + tip_cents),
  per_person_cents integer not null check (per_person_cents > 0),
  created_at       timestamptz not null default now()
);

comment on table public.splits is 'Bill splits saved by each signed-in user.';

-- Fast "my history, newest first" lookups.
create index if not exists splits_user_id_created_at_idx
  on public.splits (user_id, created_at desc);

-- 2. Row-level security: each user can only see and change their own rows ---
alter table public.splits enable row level security;

drop policy if exists "Users can view their own splits" on public.splits;
create policy "Users can view their own splits"
  on public.splits for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can save their own splits" on public.splits;
create policy "Users can save their own splits"
  on public.splits for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own splits" on public.splits;
create policy "Users can delete their own splits"
  on public.splits for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- No update policy: saved splits are a record and can't be edited, only deleted.

-- 3. Table permissions for the app's API roles --------------------------------
-- Signed-out visitors (anon) get nothing; signed-in users get exactly what the
-- policies above allow.
revoke all on public.splits from anon;
revoke all on public.splits from authenticated;
grant select, insert, delete on public.splits to authenticated;
