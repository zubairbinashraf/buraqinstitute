-- Buraq Institute LMS core (run after migrations 001-008)
-- Adds assignments, submissions, learning goals, parent links and verifiable certificates.
-- Uses Supabase Auth UUIDs; never stores passwords in these tables.
alter type public.app_role add value if not exists 'parent';

create table if not exists public.lms_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(trim(title)) between 2 and 160),
  instructions text not null default '',
  course text not null default '',
  due_at timestamptz,
  status text not null default 'published' check (status in ('draft','published','closed')),
  created_at timestamptz not null default now()
);
create table if not exists public.lms_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.lms_assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  answer text not null default '',
  attachment_url text,
  submitted_at timestamptz not null default now(),
  grade numeric(5,2) check (grade between 0 and 100),
  teacher_feedback text,
  graded_at timestamptz,
  unique (assignment_id, student_id)
);
create table if not exists public.lms_learning_goals (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  created_by uuid not null references public.profiles(id),
  title text not null check (length(trim(title)) between 2 and 160),
  target_date date,
  progress smallint not null default 0 check (progress between 0 and 100),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.lms_parent_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  relationship text not null default 'Parent/Guardian',
  approved_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  unique(parent_id, student_id), check(parent_id <> student_id)
);
create table if not exists public.lms_certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique,
  student_id uuid not null references public.profiles(id) on delete cascade,
  course text not null,
  issued_by uuid not null references public.profiles(id),
  issued_at timestamptz not null default now(),
  notes text not null default ''
);

alter table public.lms_assignments enable row level security;
alter table public.lms_submissions enable row level security;
alter table public.lms_learning_goals enable row level security;
alter table public.lms_parent_links enable row level security;
alter table public.lms_certificates enable row level security;
grant select,insert,update,delete on public.lms_assignments to authenticated;
grant select,insert,update,delete on public.lms_submissions to authenticated;
grant select,insert,update,delete on public.lms_learning_goals to authenticated;
grant select,insert,delete on public.lms_parent_links to authenticated;
grant select,insert on public.lms_certificates to authenticated;

-- Assignments: assigned teacher/admin manage; student and linked parent read.
drop policy if exists lmsa_read on public.lms_assignments;
create policy lmsa_read on public.lms_assignments for select to authenticated using (
 student_id=auth.uid() or teacher_id=auth.uid() or public.is_admin() or exists(select 1 from public.lms_parent_links pl where pl.parent_id=auth.uid() and pl.student_id=lms_assignments.student_id)
);
drop policy if exists lmsa_write on public.lms_assignments;
create policy lmsa_write on public.lms_assignments for all to authenticated using (
 public.is_admin() or (teacher_id=auth.uid() and public.teaches(student_id))
) with check (public.is_admin() or (teacher_id=auth.uid() and public.teaches(student_id)));

-- Students submit their own work; assigned teacher/admin can grade.
drop policy if exists lmss_read on public.lms_submissions;
create policy lmss_read on public.lms_submissions for select to authenticated using (
 student_id=auth.uid() or public.is_admin() or exists(select 1 from public.lms_assignments a where a.id=assignment_id and a.teacher_id=auth.uid()) or exists(select 1 from public.lms_parent_links pl where pl.parent_id=auth.uid() and pl.student_id=lms_submissions.student_id)
);
drop policy if exists lmss_student_insert on public.lms_submissions;
create policy lmss_student_insert on public.lms_submissions for insert to authenticated with check (
 student_id=auth.uid() and exists(select 1 from public.lms_assignments a where a.id=assignment_id and a.student_id=auth.uid() and a.status='published')
);
drop policy if exists lmss_student_update on public.lms_submissions;
create policy lmss_student_update on public.lms_submissions for update to authenticated using (student_id=auth.uid() and grade is null) with check (student_id=auth.uid() and grade is null and exists(select 1 from public.lms_assignments a where a.id=assignment_id and a.student_id=auth.uid() and a.status='published'));
drop policy if exists lmss_grade on public.lms_submissions;
create policy lmss_grade on public.lms_submissions for update to authenticated using (public.is_admin() or exists(select 1 from public.lms_assignments a where a.id=assignment_id and a.teacher_id=auth.uid())) with check (public.is_admin() or exists(select 1 from public.lms_assignments a where a.id=assignment_id and a.teacher_id=auth.uid()));

-- Goals: student and linked parent can read; assigned teacher/admin can create/update.
drop policy if exists lmsg_read on public.lms_learning_goals;
create policy lmsg_read on public.lms_learning_goals for select to authenticated using (student_id=auth.uid() or public.is_admin() or public.teaches(student_id) or exists(select 1 from public.lms_parent_links pl where pl.parent_id=auth.uid() and pl.student_id=lms_learning_goals.student_id));
drop policy if exists lmsg_write on public.lms_learning_goals;
create policy lmsg_write on public.lms_learning_goals for all to authenticated using (public.is_admin() or student_id=auth.uid() or public.teaches(student_id)) with check (public.is_admin() or student_id=auth.uid() or public.teaches(student_id));

-- Parent-child links and certificates are admin-controlled.
drop policy if exists lmpl_read on public.lms_parent_links;
create policy lmpl_read on public.lms_parent_links for select to authenticated using (parent_id=auth.uid() or student_id=auth.uid() or public.is_admin());
drop policy if exists lmpl_admin on public.lms_parent_links;
create policy lmpl_admin on public.lms_parent_links for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists lmsc_read on public.lms_certificates;
create policy lmsc_read on public.lms_certificates for select to authenticated using (student_id=auth.uid() or public.is_admin() or public.teaches(student_id) or exists(select 1 from public.lms_parent_links pl where pl.parent_id=auth.uid() and pl.student_id=lms_certificates.student_id));
drop policy if exists lmsc_issue on public.lms_certificates;
create policy lmsc_issue on public.lms_certificates for insert to authenticated with check (public.is_admin());
create index if not exists lms_assignments_student_due on public.lms_assignments(student_id,due_at);
create index if not exists lms_submissions_assignment on public.lms_submissions(assignment_id);
create index if not exists lms_goals_student on public.lms_learning_goals(student_id,target_date);
