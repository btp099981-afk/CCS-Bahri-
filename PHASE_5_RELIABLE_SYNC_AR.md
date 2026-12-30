# SCOC Bahri — Phase 5: Reliable offline synchronization

## Implemented
- Durable IndexedDB outbox with stable client operation IDs.
- Explicit operation states: pending, syncing, failed, and synced history.
- Retry scheduling with capped exponential backoff; retries are serialized to avoid concurrent sends.
- Manual retry for failed queued operations.
- Recent successful synchronization history is retained locally for diagnostics.
- Prayer requests and ministry signups send the stable operation ID to Supabase.
- Unique indexes on `client_operation_id` (PostgreSQL permits multiple NULL values) prevent duplicate rows if the server accepted a request but the client lost the response and retries.
- Existing offline drafts, downloads, and per-user private notification cache remain separate.

## Production database
Migration `scoc_phase5_idempotent_offline_sync` applied successfully to the connected SCOC Bahri Supabase project. It adds nullable idempotency columns and full unique indexes to:
- `public.ccs_prayer_requests`
- `public.ccs_ministry_signups`

Legacy rows are preserved; null operation IDs remain valid.

## Validation still required
- CI syntax/build checks on the updated commit.
- Test airplane mode → queue request → restore connection → confirm exactly one server row.
- Repeat the same test with a forced lost response / retry.
- Verify member and owner RLS behavior on a physical Android device.
- Background Sync is opportunistic and browser/OS dependent; the app also retries on reconnect, focus, and foreground resume.

## APK size
Do not add filler or duplicate assets to hit an arbitrary size. Two additional public-domain recordings were added to the offline hymn library (Christ Arose and a church-organ postlude), bringing the bundled library to eight recordings with a build-time validation threshold of 45 MB. The APK build marks OGG files as uncompressed Android assets; the final APK must still be measured after CI completes to confirm it exceeds 70 MB.
