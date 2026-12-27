-- Buraq Institute: login repair. Run ONCE in Supabase > SQL Editor. Safe to run many times.
-- Fixes: "Incorrect ID or password" for IDs created by Admin Center (unconfirmed email, wrong login email, password mismatch).
create extension if not exists pgcrypto;

-- Admin-only: make the login for a code work with the password saved in public.credentials.
create or replace function public.admin_repair_login(p_code text, p_password text default null)
returns text language plpgsql security definer set search_path = public, auth, extensions as $$
declare
  v_email text := lower(regexp_replace(trim(p_code), '[^a-zA-Z0-9._-]', '', 'g')) || '@login.buraqinstitute.com';
  v_cred public.credentials%rowtype;
  v_uid uuid; v_pw text;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  select * into v_cred from public.credentials where lower(code) = lower(trim(p_code)) limit 1;
  v_pw := coalesce(nullif(p_password, ''), v_cred.password);
  if v_pw is null then return 'no_password'; end if;
  select id into v_uid from public.profiles where lower(student_code) = lower(trim(p_code)) limit 1;
  if v_uid is null then select id into v_uid from auth.users where lower(email) = lower(coalesce(v_cred.email, v_email)) limit 1; end if;
  if v_uid is null then select id into v_uid from auth.users where lower(email) = v_email limit 1; end if;
  if v_uid is null then return 'missing'; end if;
  update auth.users set email = v_email,
         encrypted_password = crypt(v_pw, gen_salt('bf')),
         email_confirmed_at = coalesce(email_confirmed_at, now()),
         confirmation_token = coalesce(confirmation_token, ''),
         updated_at = now()
   where id = v_uid;
  update auth.identities set identity_data = jsonb_set(coalesce(identity_data, '{}'::jsonb), '{email}', to_jsonb(v_email)), updated_at = now()
   where user_id = v_uid and provider = 'email';
  update public.profiles set student_code = coalesce(student_code, upper(trim(p_code))),
         role = coalesce(nullif(v_cred.role, '')::public.app_role, role),
         full_name = coalesce(nullif(full_name, ''), v_cred.full_name, '') where id = v_uid;
  update public.credentials set email = v_email, password = v_pw where lower(code) = lower(trim(p_code));
  return 'fixed';
end $$;
revoke all on function public.admin_repair_login(text, text) from public, anon;
grant execute on function public.admin_repair_login(text, text) to authenticated;

-- One-time bulk repair of every ID already in public.credentials (runs as postgres, no admin check needed here).
do $$
declare r record; v_email text; v_uid uuid;
begin
  for r in select * from public.credentials loop
    v_email := lower(regexp_replace(trim(r.code), '[^a-zA-Z0-9._-]', '', 'g')) || '@login.buraqinstitute.com';
    select id into v_uid from public.profiles where lower(student_code) = lower(r.code) limit 1;
    if v_uid is null then select id into v_uid from auth.users where lower(email) in (lower(r.email), v_email) limit 1; end if;
    if v_uid is not null then
      update auth.users set email = v_email, encrypted_password = crypt(r.password, gen_salt('bf')),
             email_confirmed_at = coalesce(email_confirmed_at, now()), confirmation_token = coalesce(confirmation_token, ''), updated_at = now() where id = v_uid;
      update auth.identities set identity_data = jsonb_set(coalesce(identity_data, '{}'::jsonb), '{email}', to_jsonb(v_email)), updated_at = now() where user_id = v_uid and provider = 'email';
      update public.profiles set student_code = coalesce(student_code, r.code), full_name = coalesce(nullif(full_name, ''), r.full_name, '') where id = v_uid;
    end if;
  end loop;
end $$;
-- Result check: every row below should show confirmed = true
select c.code, c.role, (u.email_confirmed_at is not null) as confirmed, u.email
from public.credentials c left join public.profiles p on lower(p.student_code) = lower(c.code) left join auth.users u on u.id = p.id order by c.created_at;
