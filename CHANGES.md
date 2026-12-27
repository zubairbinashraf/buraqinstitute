# Changes (v2)
- Footer line gap on phones fixed.
- Window + birds section: images are now transparent overlays (window.webp, birds.webp) and the section uses the same colour as the section above, in light and dark mode.
- 9-line and 16-line Quran: playing-ayah highlight fits the text.
- Reciters: added Abdul Basit, Saad Al-Ghamdi, Yasser Al-Dosary, Nasser Al-Qattami (verse by verse) and Al-Ossi, Luhaidan, Omar Al-Darweez, Raad Al-Kurdi (full surah via mp3quran.net). Automatic fallback chain if a file is missing.
- Live session: 3 extra qaris behind "View all qaris" (PLACEHOLDER names, replace them).
- New sections: Why Buraq, learning pathway (EN/UR/AR).
- Complete dark-mode colours.
- Typo and teacher-name fixes, logo reduced to 83KB, sitemap/robots point to the GitHub Pages URL.
## To verify
- Listen to each qari on a phone. Raad Al-Kurdi has only part of the Quran recorded.
- Hero numbers, "Certified" wording and teacher names must be true.
- Login is still browser-based; see SETUP_SUPABASE.md before storing real student data.

- Round 2: original font restored, trust strip removed, Khalid Al-Jaleel removed, window image regraded from the original photo, popups centred, navbar animations, footer text on the 50px grid on phones.

- Round 3: "Why Buraq" is now light (dark mode keeps its dark look); all button animations unified (smooth lift, no pulsing; hero's "Book 1-on-1" and "Launch Interactive Quran" untouched; headings untouched); Enroll buttons brown->gold instead of black; new "Deepen Your Knowledge" section under the learning path (Arabic Grammar, Arabic Language, Usool-e-Hadith, Hadiths, Spoken English), EN/UR/AR headings.

- Round 4 (after reviewing Qutor, Ilm Essentials, Al Midrar): new sections How it Works, Teachers (built from the booking teacher list), Kids/Adults/Sisters, Plans, Reviews (rating summary, filters, slider, write-a-review form), Ayah of the Day + Prayer Times, Teach with Buraq. FAQ now 8 questions. SEO JSON-LD, PWA (manifest + sw.js), extras.js added. EN/UR/AR text for all new headings.
## Replace before going live
- Reviews in extras.js (REVIEWS) are SAMPLES with a visible "Sample" tag. Replace with real ones, then set sample:false.
- Plan prices in extras.js (PLANS) are empty ("Ask for fee"). Class days/length are suggestions, edit them.
- Teacher entries 4-6 in index.html are placeholders (already noted earlier).

- Round 5: page-by-page navigation (menu opens only the chosen page; Back button works), short Home with Explore tiles, repeated sections merged (About+Why, teacher list now only on Teachers page, duplicate Deepen section removed), new reviews engine (reviews.js, 2,400 SAMPLE reviews tagged "Sample", search/filter/sort/show more), upgraded buttons (sheen, ripple, press), mobile bottom bar, breadcrumb, What's-next strip. Real reviews: edit reviews.json then set EXTRAS.demoReviews = 0 in extras.js.

- Round 6: language globe no longer spins; Home reviews keep only the rating card + sliding highlights (search, filters, review list and Write a Review are on Menu > Reviews); 4.7 is black; right-hand stat cards slide in, count up and lift on hover; mobile bottom bar removed; Ayah of the Day (Arabic + Urdu + English) and Hadith of the Day sit above Reviews with Prayer Times on the right; Teachers removed from Home (still in Menu) and the Learning Path section added in its place.
## Before going live (round 6)
- Hadith texts and references are in extras.js (HADITHS): have a scholar check them once.
- Reviews: the demo-reviews note was removed on request. Set EXTRAS.demoReviews to 0 once real reviews are in reviews.json.

- Round 7: dark-mode side menu text is white again (body.dark a{color:inherit} was overriding it); new advanced Sleep Timer in the Quran reader (sleep-timer.js: time presets + custom, end of ayah / end of surah / after N ayahs, volume fade-out, count-only-while-playing, +5/+15 extend, cancel, floating countdown chip, EN/UR/AR, remembers settings); 5 more teachers (Qari Muhammad Ibrahim Sb, Qari Usman Sb, Qari Yahya Sb, Ustazah Khadija, Ustazah Aisha) are PLACEHOLDERS: replace names/specialities with real teachers in index.html (#teacherSource and #teacherSelect); Home reviews now show a fresh random set on every visit (3 rows).

- Round 8: golden logo (images/logo-gold.png) in the side menu and in dark mode; FAQ now on Home before Reviews (still in the menu); Sleep Timer button is compact with a high-contrast gold countdown pill.

- Round 9: drawer logo back to normal size (golden colour kept); Sleep Timer button redesigned (icon tile, status text, gold time pill, progress bar); Instagram link set in SITE.social.instagram.

- Round 10: Sleep Timer button recoloured (cream/gold, dark text); colours are variables --sb-* at the end of upgrade.css.

- Round 11: Sleep Timer button is now a compact 44px pill; the moon has a progress ring that shrinks while the timer runs.

- Round 12: Urdu (Nastaliq) typography fit: bigger line-height on headings, paragraphs, buttons, cards and menu; slightly smaller hero/section sizes; no letter-spacing/uppercase in Urdu (end of upgrade.css).

- Round 13 (Phase 1): images compressed (2.7MB -> 0.9MB), PWA icons 192/512 + maskable, SITE.demo = false (demo accounts off), privacy.html + terms.html (footer links), sitemap updated, service worker v8, forms can post to Supabase (supabase-config.js + migrations/002_inquiries.sql). Reviews/stats left as the owner decided.
- Round 14: config URL fixed (was a markdown link), login by ID, Admin Center (admin-center.js), migration 003, ID/password creation + WhatsApp link.
- Round 15: admin center theme/responsive fix, portal-pro.css skin, 004_grants.sql (permission denied fix).

- Round 16: course dropdown when creating IDs (Admin Center, approvals and classic panel; teachers get a course/subject too); all portal text in English (no Roman Urdu); unified page headings for Student, Teacher, Admin Panel and Admin Center; new professional portal colour system in portal-pro.css (light + dark); processing spinner with "Processing..." inside buttons while data is saved (ui-busy.js); mobile fixes (sticky top bar, safe areas, no overflow on narrow phones); search box for students/teachers; student IDs restart numbering each year; login labels fixed for teachers.

- Round 17 (this upgrade): Classic Admin Panel student and teacher creation now also creates Supabase Auth users and profile/credential records, so newly created IDs use the same real login as Admin Center. Existing local-only accounts are not migrated automatically.
- Short WhatsApp credential message (name, ID, password, course and login link).
- Student dashboard now includes an assessment/attendance trend chart; weekly timetable editor added under Admin Panel > Settings and timetable appears in the student dashboard.
- Admin Center responsive breakpoint adjusted for desktop-mode phones/tablets; portal containers, tables, grids and cards now adapt more safely to narrow screens.
- No Supabase SQL changes are required for these code changes. Existing project must already have migrations 001-004 and Email confirmation disabled for student/teacher signup.
- Note: the supplied ZIP did not contain any Salah Tracker code or homepage section, so there was no existing Salah Tracker to relocate into the hamburger menu.


## Teacher login hotfix
- Added a Supabase Auth bridge for ID-to-login-email mapping, password login, role verification, and account creation.
- Removed the unused duplicate app script include to prevent double event initialization.
- Teacher IDs created by Admin Center and the classic Admin Panel use the same deterministic login-email mapping.
- No new SQL migration is required; existing `profiles.student_code` stores both student and teacher login codes.


## Teacher authentication diagnostics (2026-12-18)
- Admin Center no longer treats a Supabase signup response without a session as a fully usable login account.
- Clear guidance is shown when email confirmation is enabled, or when an earlier account already exists.
- Teacher login now gives a specific message for unconfirmed accounts and invalid credentials.
- Supabase network failures now include a useful connection diagnostic.
- Important limitation: a static GitHub Pages site using only the public anon/publishable key cannot securely bypass Supabase email confirmation. If confirmation is enabled, an administrator must confirm the account or change the Email provider setting; doing so securely without manual dashboard changes requires a trusted server-side function using a secret service-role key.


## Weekly class schedule
- Added a Class Schedule tab to the Admin Center. Admin selects student, teacher, course, day, time, duration and recurrence length.
- Uses the existing Supabase `courses`, `enrollments`, and `classes` tables; no new SQL migration is required when the supplied base schema is already installed.
- Teacher Portal now has a Weekly Schedule tab. Student dashboard loads the next seven days of scheduled classes.
- Recurrence is materialized as individual class sessions for the selected number of weeks. Admin can cancel individual upcoming sessions.
- This feature requires the existing tables and admin/student/teacher RLS policies from the supplied schema to be installed.


## Advanced timetable and portal UX update (18 Dec 2026)
- Added a clearly labeled Admin Center `Schedule & Time Manager` tab with explicit start-time and end-time controls.
- Weekly class duration is calculated from start/end time and recurring sessions are published through the existing Supabase `enrollments` and `classes` tables.
- Added a full seven-day student `Class Timetable` page with daily cards, teacher, course, start/end times, and optional join links.
- Improved teacher weekly schedule into a seven-day calendar and added a schedule-time request form. Teacher requests are saved in the existing `complaints` table for Admin review; teachers cannot directly alter the published timetable.
- Admin Schedule Manager now displays teacher schedule requests alongside published classes.
- Enhanced the student progress chart with smooth animated line drawing, gradient area fills, responsive sizing, and clearer grid labels.
- Pinned key portal topbars, section headings, and navigation bars while scrolling.
- No Supabase SQL migration added. Uses existing `classes`, `enrollments`, `profiles`, `courses`, and `complaints` tables and their existing RLS policies.


## Teacher learning reports + schedule validation (18 Dec 2026)
- Admin schedule selector now uses valid Supabase-linked profiles (student_code + role), rather than credential rows that may not have matching profiles. Missing account/profile details are reported explicitly.
- Improved schedule save errors for enrollment/class insert failures.
- Teacher Daily Report now has Hifz/Sabaq and Nazra modes, Surah selection, Ayah-from/to selectors, Para 1-30 for Nazra, attendance, grade, remarks, and compressed optional photo attachment.
- Student Assessment report displays the teacher's attached photo with each report.
- Brown portal top bars are forced sticky on mobile and desktop.
- IMPORTANT: report entries and compressed photos continue to use the existing browser-local reports store (localStorage). They are not synchronized between different devices/browsers. Cross-device report/photo sync requires a server-side database/storage setup.
- Surah and Ayah metadata is loaded from AlQuran Cloud API; internet is required when opening the teacher report form.

- Teacher portal now pulls assigned students from Supabase enrollments, so Admin Center assignments are visible in the teacher's Daily Report list.
- Teacher reports sync through the existing `progress_notes` table; report photos are compressed and stored in the existing `remarks` text field as JSON. Student portal retrieves these reports on login. No new table or bucket is required.
- Classic Administration now has a dedicated Class Schedule entry that opens the Admin Center Schedule & Time Manager.
- Legacy accounts missing `profiles.student_code` attempt a safe self-repair at their next ID-based login.

- Round 18: Progress Tracking redesigned as a premium multi-column analytics dashboard in the Buraq walnut/cream/gold/green palette. Added 7/30/90-day filters; learning performance trend; assessment and attendance KPIs; attendance breakdown; weekly activity bars; Hifz/Nazra/other lesson mix; Hifz Juz goal ring; monthly report target; latest teacher feedback. All analytics are calculated from the student's actual teacher reports and Juz records; empty states remain honest (no fabricated activity data). Responsive two/one-column layouts and dark-mode styling included.

## UI stability repair (18 Dec 2026)
- Fixed the sticky portal heading contrast regression: dark walnut header and visible white title/description are restored.
- Repaired the Student Portal desktop layout with a pinned, independently scrollable left sidebar; on tablet/mobile it becomes a pinned horizontal navigation strip.
- Kept the brown top bar pinned and made portal scrolling compatible with sticky positioning.
- Fixed progress analytics rendering after the dashboard becomes visible (canvas sizing previously could occur while a view was hidden), and redraws charts on viewport resize.
- Added a clear empty-data message so charts do not look broken before teacher reports exist.
- Improved analytics card text contrast and responsive 3/2/1-column layouts, including dark mode.
- No Supabase schema, keys, auth configuration, or RLS policies were changed.

## Portal shell + schedule approval (19 Dec 2026)
- New portal-shell.css: each portal is a fixed app shell. Top bar, heading, Student sidebar and Admin/Teacher tab bar stay pinned; only the content scrolls. Compact heading, polished cards, tabs, tables, dark mode, phone layout.
- New schedule-requests.js: Teacher request -> Admin Approve/Decline -> weekly classes published -> visible in Student and Teacher timetables. No SQL change (uses complaints, enrollments, classes, courses).
- Classic Admin "Class Schedule" tab and Admin Center schedule tab now list pending requests (badge count), approve with course/weeks/link, decline with reason, and list/cancel published classes.
- Teacher portal shows "My requests" with Pending / Approved / Declined status.
- Student dashboard "Next Class" shows the real next class.
- Service worker bumped to v15.

## Top bar, 12-hour time, pinned profile (19 Dec 2026)
- All class times now show in 12-hour format with AM/PM.
- Portal top bar redesigned (logo, portal name, role chip, description, date, theme/Close/Logout); the duplicate heading banner is removed.
- Student sidebar: name + ID card stays pinned, only the menu scrolls.
- Admin Center menu: schedule badge no longer overflows.

## Timetable redesign, unified bars, touch layout (19 Dec 2026)
- New timetable: 7-day strip + one row per date (today highlighted), 12-hour cards with duration, live/"in 2 h" badge and Join button. Used by Student and Teacher.
- Every top bar (Student, Teacher, Admin, Admin Center) is now the same 56px height and style.
- Touch devices in "Desktop site" mode get the compact tab-strip layout with larger touch targets.
- Light/Dark switch removed from the portals; it exists only in the website menu.

## Portal QA pass (19 Dec 2026)
- Fixed student sidebar growing wider than the screen on touch devices in desktop-site mode (tabs could not scroll).
- Status pills (Approved / Pending / Declined) no longer shrink or clip; request cards stack cleanly on phones.
- Teacher "My requests" shows student names; grid cards line up; sticky headings blend with the page.
- The portals no longer contain any theme switch; they follow the single Dark/Light option in the website menu.

## App icon (19 Dec 2026)
- New installable-app icons: white logo on dark brown (icon-192, icon-512, icon-maskable-512, apple-touch-icon). Manifest and index.html updated; service worker v22.

## Share / Install app (19 Dec 2026)
- Site menu: "Share App" (native share sheet, falls back to copy link / WhatsApp) and "Install App". Shared link opens with an install banner on supported phones. New file app-share.js; service worker v23.

## Desktop/Mobile view switch (19 Dec 2026)
- Site menu button "Desktop View / Mobile View" (works inside the installed app, remembered between visits). Service worker v24.

## Faster app updates (19 Dec 2026)
- Service worker v25 fetches with no-cache and the page reloads once when a new version installs, so the installed app updates itself.

## View switch hardening (19 Dec 2026)
- Desktop/Mobile View now writes a fresh viewport tag with an explicit zoom-out scale and reloads the page, so installed apps apply it. Service worker v26.

## Desktop view rebuilt (19 Dec 2026)
- Desktop View now opens desktop.html: the real site inside a 1100px frame scaled to the screen. Independent of browser viewport rules, so it works in the installed app. Service worker v28.

## Desktop View fit fix (SW v29)
- desktop.html now measures its own wrapper (not innerWidth) so the 1100px frame fits every phone/tablet width; re-fits on resize, rotate, visualViewport and for the first 5 seconds.
- Hero description wraps instead of running off the right edge.

## Mobile View now forced even when phone is stuck in "Desktop site" (SW v30)
- desktop.html is now a general view shell: Desktop View = 1100px frame, Mobile View = phone-width frame, both scaled to the screen.
- index.html redirects into the shell when the phone screen is small but the page got a wide (desktop-site) viewport, so "Mobile View" works even if the installed app inherited Chrome's Desktop site setting.

## Course shortlist, favourite control and English Dua translations
- Replaced the course-card Compare selection label with Add to shortlist.
- Replaced the comparison table action with a course shortlist, including course details, free-trial links and remove controls.
- Corrected the favourite heart button to a fixed square/circular control with centered icon and keyboard focus styling.
- Buraq Noor Duas now loads and displays the English Quran translation separately from Arabic and Urdu.
- See `PHASE-STATUS-AND-RELEASE-NOTES.md` for implemented changes, validation, and production blockers. This update does not claim unverified external integrations as complete.
