-- Forms (registration, booking, complaints, reviews) from the website land here.
-- Anyone can INSERT (visitors), only admins can READ. Run in Supabase SQL Editor AFTER 001_schema.sql.
create table if not exists public.inquiries (
  id bigint generated always as identity primary key,
  type text not null check (length(type) <= 40),
  payload jsonb not null check (length(payload::text) <= 8000),
  created_at timestamptz not null default now()
);
alter table public.inquiries enable row level security;
drop policy if exists inq_insert on public.inquiries;
drop policy if exists inq_select on public.inquiries;
create policy inq_insert on public.inquiries for insert to anon, authenticated with check (true);
create policy inq_select on public.inquiries for select to authenticated using (public.is_admin());
