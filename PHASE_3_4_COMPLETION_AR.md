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
- Phase 3 and 4 checks are recorded above.
- Phase 5 implementation is recorded in `PHASE_5_RELIABLE_SYNC_AR.md`.
- The updated Android build and physical-device checks must complete before claiming release readiness.
