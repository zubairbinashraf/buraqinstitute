-- Buraq Institute: base schema + RLS. Run in Supabase SQL Editor (new project / empty tables).
-- Does NOT touch existing browser data. Never put the service_role key in frontend code.
create extension if not exists pgcrypto;
create type public.app_role as enum ('student','teacher','admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null default 'student',
  full_name text not null default '',
  student_code text unique,           -- e.g. BI-2026-0142
  phone text, country text, language text default 'en' check (language in ('en','ur','ar')),
  created_at timestamptz not null default now()
);
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  teacher_id uuid references public.profiles(id) on delete set null,
  status text not null default 'active' check (status in ('pending','active','completed','paused')),
  created_at timestamptz not null default now(),
  unique (student_id, course_id)
);
create table public.classes (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  starts_at timestamptz not null, duration_min int not null default 30, meeting_url text
);
create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('present','absent','late','leave')),
  marked_by uuid references public.profiles(id), marked_at timestamptz default now(),
  unique (class_id, student_id)
);
create table public.progress_notes (          -- daily sabaq / diary
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id),
  note_date date not null default current_date, sabaq text, remarks text
);
create table public.vouchers (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  month date not null, amount numeric(10,2) not null check (amount >= 0),
  status text not null default 'unpaid' check (status in ('unpaid','paid','overdue')),
  paid_at timestamptz, unique (student_id, month)
);
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null, body text not null,
  audience text not null default 'all' check (audience in ('all','students','teachers')),
  created_by uuid references public.profiles(id), created_at timestamptz default now()
);
create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null, message text not null,
  status text not null default 'open' check (status in ('open','in_review','resolved')),
  created_at timestamptz default now()
);
create table public.bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  surah int not null check (surah between 1 and 114), ayah int not null check (ayah >= 1),
  is_last_read boolean not null default false,
  primary key (user_id, surah, ayah)
);
create table public.activity_log (
  id bigserial primary key, actor uuid, action text not null, detail jsonb, at timestamptz default now()
);

-- helpers (security definer avoids recursive RLS)
create function public.current_role_() returns public.app_role
  language sql stable security definer set search_path = public as
  $$ select role from public.profiles where id = auth.uid() $$;
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
  $$ select coalesce(public.current_role_() = 'admin', false) $$;
create function public.teaches(s uuid) returns boolean language sql stable security definer set search_path = public as
  $$ select exists (select 1 from public.enrollments where student_id = s and teacher_id = auth.uid()) $$;

-- auto-create a student profile on signup (role is NEVER taken from client metadata)
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- block self role-escalation
create function public.guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then raise exception 'role change not allowed'; end if;
  return new;
end $$;
create trigger guard_profile before update on public.profiles for each row execute function public.guard_profile();

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;
alter table public.classes enable row level security;
alter table public.attendance enable row level security;
alter table public.progress_notes enable row level security;
alter table public.vouchers enable row level security;
alter table public.announcements enable row level security;
alter table public.complaints enable row level security;
alter table public.bookmarks enable row level security;
alter table public.activity_log enable row level security;

create policy p_sel on public.profiles for select using (id = auth.uid() or public.is_admin() or public.teaches(id));
create policy p_upd on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy p_adm on public.profiles for delete using (public.is_admin());

create policy c_sel on public.courses for select using (active or public.is_admin());
create policy c_all on public.courses for all using (public.is_admin()) with check (public.is_admin());

create policy e_sel on public.enrollments for select using (student_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());
create policy e_all on public.enrollments for all using (public.is_admin()) with check (public.is_admin());

create policy cl_sel on public.classes for select using (exists (select 1 from public.enrollments e where e.id = enrollment_id and (e.student_id = auth.uid() or e.teacher_id = auth.uid())) or public.is_admin());
create policy cl_w on public.classes for all using (public.is_admin()) with check (public.is_admin());

create policy a_sel on public.attendance for select using (student_id = auth.uid() or public.teaches(student_id) or public.is_admin());
create policy a_w on public.attendance for all using (public.teaches(student_id) or public.is_admin()) with check (public.teaches(student_id) or public.is_admin());

create policy n_sel on public.progress_notes for select using (student_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());
create policy n_w on public.progress_notes for all using ((teacher_id = auth.uid() and public.teaches(student_id)) or public.is_admin()) with check ((teacher_id = auth.uid() and public.teaches(student_id)) or public.is_admin());

create policy v_sel on public.vouchers for select using (student_id = auth.uid() or public.is_admin());
create policy v_w on public.vouchers for all using (public.is_admin()) with check (public.is_admin());

create policy an_sel on public.announcements for select using (auth.uid() is not null and (audience = 'all' or public.is_admin() or (audience = 'students' and public.current_role_() = 'student') or (audience = 'teachers' and public.current_role_() = 'teacher')));
create policy an_w on public.announcements for all using (public.is_admin()) with check (public.is_admin());

create policy cp_sel on public.complaints for select using (author_id = auth.uid() or public.is_admin());
create policy cp_ins on public.complaints for insert with check (author_id = auth.uid());
create policy cp_upd on public.complaints for update using (public.is_admin()) with check (public.is_admin());

create policy b_all on public.bookmarks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy log_sel on public.activity_log for select using (public.is_admin());

-- FIRST ADMIN: sign up normally, then run once in SQL Editor (replace the email):
-- update public.profiles set role='admin' where id = (select id from auth.users where email='you@example.com');
