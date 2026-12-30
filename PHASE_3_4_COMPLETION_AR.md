# SCOC Bahri — Phase 3 & 4 Completion Record

## Phase 3 — content experience
- Bible story reader added to the digital library.
- Live story query uses `is_published = true`, matching the production schema.
- Published story records currently present in Supabase: 18.
- Sermon cards open a dedicated detail view with supported media playback/opening.
- Story, sermon and hymn sharing uses the device share sheet when supported, with clipboard fallback.
- Existing offline content support is retained.

## Phase 4 — member messaging
- Member inbox reads only the authenticated user's notification rows.
- Realtime subscription listens for inserts filtered to the current user's ID.
- Unread count is reflected on the messages entry.
- Offline notification cache is scoped per authenticated user and cleared when switching account/signing out.
- Owner admin panel includes audience-targeted in-app broadcast and read/recipient audit log.
- Supabase migration `20261230114548_scoc_bahri_profile_welcome_inbox_notification` is applied and verified; new profile inserts create an in-app welcome notification.
- Existing broadcast and audit RPCs are present in the production database.
- OS-level push notifications are not claimed; FCM needs a separate secured server sender and credentials.

## Verification
- JavaScript syntax checks passed for the changed application modules and inline scripts.
- Production Supabase checks confirm the welcome trigger, broadcast RPCs, RLS on stories/sermons/notifications, realtime publication for notifications, and 18 published story rows.
- Android build must complete on the latest commit and produce a retrievable APK artifact before release delivery.
- Physical-device UI and account-switch tests remain necessary; CI build success alone is not a substitute.
