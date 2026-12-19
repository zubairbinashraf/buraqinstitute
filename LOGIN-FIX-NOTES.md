# Buraq Institute login correction

- Student login now passes the original Student ID to the Supabase auth bridge; the bridge performs the internal email conversion and can retain the original ID for profile mapping repair.
- Login errors no longer incorrectly call every user a Teacher. They now identify the correct portal role and use a generic ID/password message for invalid credentials.
- Opening a different portal while another role is signed in clears the in-memory role session and presents the selected portal's login screen instead of silently reopening the previous role.
- No Supabase schema, tables, policies, URL, or public key were changed.

Important: accounts created only in the old browser-local/classic panel are not automatically Supabase Auth accounts. Those IDs must be created through the Supabase-connected Admin Center to sign in on a different device/browser.

## Round 19: "Incorrect ID or password" fix (Student/Teacher)
1. Supabase > SQL Editor: run `supabase/migrations/005_login_repair.sql` once. It confirms and re-syncs every ID in `credentials` (password, login email, profile code) and shows a check table (confirmed = true).
2. Upload ALL files again (the live site still shows an old message "Incorrect Teacher ID..." that no longer exists in this code).
3. New IDs no longer depend on the "Confirm email" setting; Admin Center activates them automatically.
4. Admin Center > Students/Teachers > **Repair login** button fixes any single ID later.
5. Login retries once without stray spaces (WhatsApp copy/paste).
