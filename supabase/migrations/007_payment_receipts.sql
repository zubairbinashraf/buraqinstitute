create table if not exists public.payment_receipts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  student_code text, student_name text, title text, amount numeric(10,2), method text, txn text,
  file_path text not null,
  status text not null default 'Under Review' check (status in ('Under Review','Paid','Rejected')),
  created_at timestamptz not null default now()
);
alter table public.payment_receipts enable row level security;
grant select, insert, update on public.payment_receipts to authenticated;
drop policy if exists pr_ins on public.payment_receipts;
create policy pr_ins on public.payment_receipts for insert to authenticated with check (student_id = auth.uid() and status = 'Under Review');
drop policy if exists pr_sel on public.payment_receipts;
create policy pr_sel on public.payment_receipts for select to authenticated using (student_id = auth.uid() or public.is_admin());
drop policy if exists pr_upd on public.payment_receipts;
create policy pr_upd on public.payment_receipts for update to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
drop policy if exists rc_ins on storage.objects;
create policy rc_ins on storage.objects for insert to authenticated with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists rc_sel on storage.objects;
create policy rc_sel on storage.objects for select to authenticated using (bucket_id = 'receipts' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
