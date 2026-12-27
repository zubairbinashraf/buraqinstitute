# Buraq Institute — implementation and release status

## Applied in this package
- Preserved the existing Buraq site structure, logo assets, original brown/gold palette, and current public-site identity.
- Replaced the course-card `Compare` checkbox with `Add to shortlist`.
- Replaced the comparison action with a shortlist view containing each selected course, its level/duration/description, a free-trial action, and a remove action.
- Corrected the course favourite heart control to use a fixed 1:1 box, centered icon, true circular border radius, consistent sizing, and visible keyboard focus.
- Updated the Buraq Noor Duas page to request Arabic, Urdu, and English Quran translations and display a separate left-to-right English translation paragraph. Previously it displayed Arabic and Urdu only.
- Kept existing page language/theme handling and current backend configuration intact.

## Automated checks run
- `node --check` passed for every top-level JavaScript file in the package.
- ZIP integrity and the full source tree are checked during packaging.

## Important outstanding release blockers — not represented as completed
This package is not yet a verified enterprise production release. The following need additional implementation and/or live environment access:

1. **Security/authentication:** `supabase/migrations/003_admin_center.sql` defines a `credentials` table with a `password` text column. Do not store or reuse plaintext passwords. A migration to remove legacy credential storage and rely exclusively on Supabase Auth, plus a review of all RLS policies and role checks, is required before real student data is used. Existing accounts may need a controlled password reset/migration.
2. **Cross-device data:** some progress, tracker and other records still use browser `localStorage`; those records do not automatically sync across devices. Each required module needs a Supabase table/storage integration and per-user RLS tests.
3. **Payments:** the project contains payment/voucher features, but a live payment gateway cannot be enabled without the selected provider, merchant credentials, webhook endpoint and verification tests.
4. **Notifications:** email/WhatsApp/SMS delivery requires a provider and server-side secrets. A static GitHub Pages frontend must never contain service-role keys or provider secrets.
5. **Live classroom:** a video-class provider and its credentials/configuration are required for real meeting creation and access control.
6. **Parent portal, certificates, assignment/test workflows, and full analytics:** these require end-to-end schema, UI, permissions, and real-account tests before being marked complete.
7. **Responsive verification:** CSS and layout rules are present, but exhaustive device/browser testing in actual mobile, tablet, laptop and desktop browsers—including light and dark themes—has not been performed by this build process.

## Required before production
- Review and safely apply SQL migrations in the intended Supabase project.
- Confirm the correct admin account and role assignment.
- Audit every RLS policy using separate admin, teacher, student and parent test accounts.
- Test account creation, login, logout, password reset, schedule publication/cancellation, report/photo upload, payment approval and cross-device persistence.
- Configure only the selected third-party providers using server-side secrets.
- Replace all sample reviews, placeholder teacher details and sample pricing with verified academy information.

Do not treat a successful static JavaScript syntax check as proof that Supabase, payments, messaging or live classes work in production.
