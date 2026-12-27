# Buraq Institute — LMS release notes

## Included in this source package
- Existing Buraq public website, Quran learning tools, existing Student/Teacher/Admin portal modules and original walnut/brown + gold theme retained.
- Existing course shortlist, round heart control and English Dua translation correction retained.
- New LMS module (`lms.js`) adds Supabase-backed assignment publishing for assigned students, student work submission, teacher grading/feedback, student learning goals, a read-only parent overview, and admin LMS activity counts.
- New database migration: `supabase/migrations/009_lms_core.sql` creates assignments, submissions, goals, parent-child links and certificates with row-level security policies.
- LMS UI is responsive and uses the existing portal styling and session token.

## Required setup
1. Back up the Supabase project.
2. Confirm migrations 001–008 have been applied in order.
3. Review and run `supabase/migrations/009_lms_core.sql` in the Supabase SQL Editor.
4. For a Parent Portal account, create the user through Supabase Auth, set `profiles.role = 'parent'` using a trusted admin-only process, then have an administrator create an approved row in `lms_parent_links`.
5. Assign students to teachers in Admin Center before teachers publish assignments.
6. Test using separate admin, teacher, student and parent accounts. Verify that a student cannot read another student's work and a parent can only read linked children.

## Important security and deployment notes
- Never put the Supabase `service_role` key in this static website. The configured browser key must remain the publishable/anon key.
- Existing migration 003 defines a legacy `credentials.password` text column. Do not use it for new passwords. The long-term production fix is to move all account creation/login fully to Supabase Auth and remove plaintext credential handling after a controlled account migration. This package does not silently drop the legacy column because doing so without migrating existing accounts could lock users out.
- Existing legacy/localStorage account and report paths remain for compatibility. The new LMS features require authenticated Supabase accounts and migration 009; they do not magically convert legacy browser-only accounts into Supabase identities.
- Payments, email/WhatsApp/SMS notifications and live video classes still require a selected provider, server-side functions, credentials and live verification. No provider or credentials have been fabricated.
- Certificates table and RLS are included as a secure data foundation; a public certificate verification/issuance workflow is not yet enabled in this static release.
- Parent dashboard is read-only. Parent links must be created by an administrator after verifying the relationship outside the public frontend.

## Verification performed in this build
- JavaScript syntax checks for all top-level `.js` files.
- HTML asset references and ZIP integrity.
- Static review of migration ordering and the role-based access policies.

## Not claimed as verified
- Live Supabase migration execution, production RLS tests with real accounts, payment gateway, email/WhatsApp delivery, live classroom provider, cross-browser device QA, or full end-to-end production acceptance. These require access to the academy's Supabase project and external provider accounts.
