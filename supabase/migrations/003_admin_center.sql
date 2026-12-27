-- Run in SQL Editor after 001 and 002.
alter table public.profiles add column if not exists phone text;
alter table public.inquiries add column if not exists status text not null default 'new';
drop policy if exists inq_upd on public.inquiries;
drop policy if exists inq_del on public.inquiries;
create policy inq_upd on public.inquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy inq_del on public.inquiries for delete to authenticated using (public.is_admin());
-- Credentials given to students/teachers (visible ONLY to admin)
create table if not exists public.credentials (
  id bigint generated always as identity primary key,
  code text unique not null, role text not null, email text not null, password text not null,
  full_name text, phone text, course text, created_at timestamptz not null default now());
alter table public.credentials enable row level security;
drop policy if exists cred_admin on public.credentials;
create policy cred_admin on public.credentials for all to authenticated using (public.is_admin()) with check (public.is_admin());
