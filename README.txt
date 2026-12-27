BURAQ INSTITUTE WEBSITE
Open index.html. Folder: index.html, style.css, upgrade.css, script.js, extras.js, reviews.js, pages.js, sleep-timer.js, supabase-config.js, privacy.html, terms.html, sw.js, manifest.webmanifest, sitemap.xml, robots.txt, images/, supabase/.
Upload the WHOLE folder (all files) to your host (GitHub Pages / Netlify). Setup steps: SETUP_SUPABASE.md. Change log: CHANGES.md.
Note: login is still browser-based until the Supabase Auth phase; do not store real passwords/sensitive data yet.

UPGRADE NOTES:
- Classic Admin Panel > Students / Teachers now creates cloud login accounts when Supabase is configured and the current session is an authenticated admin.
- Use Admin Center > Create ID or Classic Admin Panel > Students/Teachers. IDs created in either route should sign in using the ID and password.
- Admin Panel > Settings includes a weekly class timetable editor. Schedule entries are currently stored in this browser (the portal's other legacy reports/settings are also browser-stored).
- Student dashboard includes a trend chart based on saved daily reports.
- The archive you supplied did not include a Salah Tracker implementation, so it could not be moved from Home into the menu.


LMS ADD-ON (v62)
- Supabase-backed assignments, student submissions, teacher grading/feedback and student learning goals are included in lms.js.
- Parent read-only overview and admin activity metrics are included. Parent linking is admin-controlled.
- Run supabase/migrations/009_lms_core.sql after migrations 001-008. Read LMS-SETUP-AND-RELEASE.md before deployment.
- This ZIP is source-complete for the included code, but live Supabase/provider integrations require migration execution and account-based acceptance testing.
