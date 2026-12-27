# Buraq Institute — Upgrade package status

## Branding preserved
- Chocolate brown: `#2b1b12`
- Gold: `#d4af37`
- Warm brown: `#8a6a49`
- Existing logo assets, imagery, typography, page content and portal styles are retained.

## Changes in this package
- Added `responsive-hardening.css` and loaded it after the existing stylesheets.
- Added responsive guardrails for small phones, large phones, tablets, laptop/desktop widths, landscape phone layouts, safe-area insets, form controls, tables, dialogs, and portal navigation.
- Added dark-theme form/portal readability overrides using the existing brown/gold palette.
- Updated the service-worker cache version and added the new stylesheet to its core cache list.
- No existing feature files, database migrations, authentication bridge, or Supabase project configuration were deleted or replaced.

## Existing feature areas retained from the supplied project
- Public academy website, course/admission/contact/review content.
- Quran and Islamic learning tools in the Noor/tools area.
- Student, teacher and admin portal structures.
- Supabase auth bridge, admin centre, schedule modules and payment receipt module.
- Existing light/dark theme toggle and PWA assets.

## Important: items that are NOT honestly certifiable as complete from this ZIP alone
These require connected Supabase credentials, schema inspection against the live project, and authenticated end-to-end testing. They must not be represented as completed merely because a front-end section or migration file exists.

1. Password handling: `supabase/migrations/003_admin_center.sql` defines `credentials.password` as plain text, and the login repair flow references it. This needs a carefully planned migration to Supabase Auth-only credential handling, existing account reconciliation, and removal of stored plaintext. Do not run an improvised destructive migration against production.
2. Cross-device data: the supplied `script.js` explicitly stores several portal records in browser `localStorage`; `advance.js` also reports a local-only fallback. These records do not become cross-device simply by deploying the static site.
3. Reports, attendance, Hifz/Sabaq/Nazra history, assignments, parent access, certificates, analytics and notifications need complete database tables, RLS policies, UI wiring, and role-specific tests. Some foundations exist; this package does not claim every requested advanced workflow is implemented end-to-end.
4. Payments: payment receipts module and migration exist, but no merchant credentials/payment-gateway setup is included. Live payment collection cannot be activated by a ZIP alone.
5. Live classroom, video calls and WhatsApp/email delivery require provider accounts, keys, permissions and integration tests.
6. Visual verification: responsive CSS has been added, but actual device/browser screenshot testing was not available in this build environment. Test Android Chrome, iOS Safari, tablet portrait/landscape, laptop and desktop before production.

## Supabase configuration / deployment
- Keep `supabase-config.js` configured with the project URL and anon/public key only. Never place the service-role key in browser files.
- Apply only migrations that have been reviewed against the current live schema. Existing migrations are preserved in `supabase/migrations/`.
- Upload the complete ZIP contents together; do not upload only `index.html` or only the new stylesheet.
- After deployment, hard-refresh and reinstall/update the PWA to refresh cached assets.

## Static checks performed
- All top-level JavaScript files passed `node --check` in the build environment.
- ZIP contents were preserved and the responsive stylesheet was added to the page and service-worker cache list.
- No claim of live authentication, database, payment, or real-device QA is made.
