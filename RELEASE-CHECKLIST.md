# Production acceptance checklist

- [ ] Apply migrations 001–009 to a backed-up Supabase project.
- [ ] Migrate every legacy account to Supabase Auth; remove plaintext password handling after account migration.
- [ ] Test Student, Teacher, Admin and Parent role assignment with separate accounts.
- [ ] Test teacher assignment visibility and student submission/teacher grading RLS boundaries.
- [ ] Test parent access for one linked child and denial for an unlinked child.
- [ ] Test class scheduling, cancellation and timezone handling with real schedules.
- [ ] Test photo/receipt uploads against private storage policies and size limits.
- [ ] Configure and test a payment provider, notification provider and video-class provider if required.
- [ ] Verify all portal workflows on actual iOS/Android phones, tablets, laptop and desktop in light/dark themes.
- [ ] Replace sample reviews, placeholder teachers, sample prices and demo content with academy-approved data.
