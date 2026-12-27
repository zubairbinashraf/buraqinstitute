create table if not exists public.portal_data (
  student_code text not null,
  key text not null check (key in ('vouchers','payments','requests')),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (student_code, key)
);
alter table public.portal_data enable row level security;
grant select, insert, update on public.portal_data to authenticated;
drop policy if exists pd_admin on public.portal_data;
create policy pd_admin on public.portal_data for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists pd_read on public.portal_data;
create policy pd_read on public.portal_data for select to authenticated using (student_code = (select p.student_code from public.profiles p where p.id = auth.uid()));
drop policy if exists pd_ins on public.portal_data;
create policy pd_ins on public.portal_data for insert to authenticated with check (key <> 'vouchers' and student_code = (select p.student_code from public.profiles p where p.id = auth.uid()));
drop policy if exists pd_upd on public.portal_data;
create policy pd_upd on public.portal_data for update to authenticated using (key <> 'vouchers' and student_code = (select p.student_code from public.profiles p where p.id = auth.uid())) with check (key <> 'vouchers' and student_code = (select p.student_code from public.profiles p where p.id = auth.uid()));
