-- Salary Tracker — Supabase schema
-- Safe to run multiple times (fully idempotent)
-- Run this in Supabase → SQL Editor

-- ── Tables ───────────────────────────────────────────────
create table if not exists salary (
  id uuid primary key default gen_random_uuid(),
  month int not null check (month between 1 and 12),
  year int not null,
  salary numeric not null default 0,
  bonus numeric not null default 0,
  notes text default '',
  created_at timestamptz default now(),
  unique (month, year)
);

create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('personal', 'mom', 'others')),
  subcategory text not null,
  amount numeric not null,
  description text default '',
  date date not null,
  image text,
  created_at timestamptz default now()
);

create table if not exists settings (
  id int primary key default 1,
  monthly_budget numeric default 40000,
  currency text default 'INR',
  theme text default 'light',
  profile_name text default 'Surya',
  avatar text
);

-- Add avatar column if upgrading from an older version
alter table settings add column if not exists avatar text;

-- Seed the single settings row
insert into settings (id) values (1) on conflict (id) do nothing;

-- ── Row Level Security ───────────────────────────────────
alter table salary   enable row level security;
alter table expenses enable row level security;
alter table settings enable row level security;

-- Drop then recreate policies (safe to re-run)
drop policy if exists "allow all salary"    on salary;
drop policy if exists "allow all expenses"  on expenses;
drop policy if exists "allow all settings"  on settings;

create policy "allow all salary"   on salary   for all using (true) with check (true);
create policy "allow all expenses" on expenses for all using (true) with check (true);
create policy "allow all settings" on settings for all using (true) with check (true);

-- ── Storage: avatars bucket ──────────────────────────────
-- Creates a public bucket for profile pictures.

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Drop then recreate storage policies (safe to re-run)
drop policy if exists "public read avatars"   on storage.objects;
drop policy if exists "allow upload avatars"  on storage.objects;
drop policy if exists "allow update avatars"  on storage.objects;
drop policy if exists "allow delete avatars"  on storage.objects;

create policy "public read avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "allow upload avatars"
  on storage.objects for insert
  with check (bucket_id = 'avatars');

create policy "allow update avatars"
  on storage.objects for update
  using (bucket_id = 'avatars');

create policy "allow delete avatars"
  on storage.objects for delete
  using (bucket_id = 'avatars');
