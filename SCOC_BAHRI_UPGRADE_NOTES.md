# SCOC Bahri — Daily Leader Communication Upgrade

This branch changes the public-facing name from CCS Bahri to **SCOC Bahri** and adds a private Administration & Daily Church Leader channel to the existing Supabase-powered church portal.

## Implemented in this branch
- Public brand and PWA application name updated to SCOC Bahri.
- App icon lettering updated to SCOC.
- Cache version advanced so devices fetch the new brand assets.
- New private channel entry in the cloud portal, visible only to admins and the daily leader role.
- Admin can create a channel for a selected service date and leader UUID.
- Admin and assigned leader can exchange messages.
- Read timestamps are recorded.
- Realtime message-insert subscription is wired in the UI (enable the table in Supabase Realtime if needed).
- Database migration adds the daily_leader role, channel/message tables, and RLS policies.

## Apply the database migration
1. Back up the existing church Supabase schema.
2. Open the existing church Supabase project (do not use Clinova's project).
3. Run `SCOC_Bahri_Daily_Leader_Channel.sql` in SQL Editor.
4. Ensure the appointed leader has an Auth account and a matching row in `ccs_profiles`.
5. Set that profile's role to `daily_leader` using the commented SQL statement.
6. Sign in as admin and create the leader's channel for the service date.
7. Test with an admin account, the assigned daily leader, and a normal member. The normal member must be unable to read channel or messages.

## Notes
- Existing internal `ccs_*` table names are intentionally preserved to avoid breaking existing database and frontend references.
- The appointed daily leader signs in using the secure email/password form and must have `role='daily_leader'` in `ccs_profiles`. This first UI iteration sends text messages and records read status; private file attachments are intentionally deferred until a dedicated storage bucket and signed-URL policies are added.

This branch has not been merged into `main` and has not been deployed to a live host.
- The UI does not upload attachments in this first iteration; private file storage requires its own bucket and signed-URL policy.
