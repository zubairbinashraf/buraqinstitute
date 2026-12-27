# Supabase setup (step by step)
Everything is done in the browser. No coding is needed.

1. Open your project at supabase.com.
2. Left menu: **SQL Editor** > **New query**. Open `supabase/migrations/001_schema.sql`, copy all the text, paste it and press **Run**. You should see "Success".
3. Create another new query, paste `supabase/migrations/002_inquiries.sql` and **Run** it.
4. **Project Settings > API**: copy the **Project URL** and the **anon public** key (never the service_role key).
5. Open `supabase-config.js` and paste them into `url` and `anonKey`, then save.
6. Upload the site, submit a test form, and check that a row appears in **Table Editor > inquiries**.
7. Keep **Authentication > Providers > Email** switched on.

## Real login
As soon as `url` and `anonKey` are filled in, login runs through Supabase. Admins use their email and password. Students and teachers use their ID (BI-2026-0001 / TCH-001) and password.

Note: the portal data itself (reports, vouchers, diary) is still saved in the user's browser. Moving it into Supabase tables is the next phase.

## Final steps
1. In the SQL Editor run `002_inquiries.sql` (if you have not yet), then `003_admin_center.sql`, then `004_grants.sql`.
2. Supabase > Authentication > Sign In / Providers > Email: turn **"Confirm email" OFF** (otherwise student IDs cannot be created).
3. First admin: Authentication > Users > Add user (your email and a password, "Auto confirm" on). Then run this in the SQL Editor:
   `update public.profiles set role='admin' where id=(select id from auth.users where email='YOUR@EMAIL');`
4. Log in as admin on the site. The **Admin Center** opens. Press **Approve + create ID** on a request, or use **Create ID** to add a student or teacher directly. Choose the course from the list, then send the ID and password on WhatsApp.


Teacher/student ID login uses a deterministic internal login email derived from the ID; users still enter only their ID and password. Keep Email authentication enabled and disable email confirmation for admin-created accounts. No extra RPC function is needed for ID lookup.
