create table if not exists public.teacher_photos (
  code text primary key,
  name text not null check (length(name) <= 80),
  photo text not null check (photo like 'data:image/jpeg;base64,%' and length(photo) < 120000),
  courses text[] not null default '{}'
);
alter table public.teacher_photos enable row level security;
grant select on public.teacher_photos to anon, authenticated;
grant insert, update on public.teacher_photos to authenticated;
create policy tp_read on public.teacher_photos for select using (true);
create policy tp_insert on public.teacher_photos for insert to authenticated with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher' and lower(p.student_code) = lower(code)));
create policy tp_update on public.teacher_photos for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher' and lower(p.student_code) = lower(code)))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher' and lower(p.student_code) = lower(code)));
