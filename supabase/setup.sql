-- Run this in Supabase Dashboard → SQL Editor

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  created_at timestamptz default now()
);

alter table notes enable row level security;

drop policy if exists "Allow public read" on notes;
drop policy if exists "Allow public insert" on notes;

create policy "Allow public read"
  on notes for select
  using (true);

create policy "Allow public insert"
  on notes for insert
  with check (true);
