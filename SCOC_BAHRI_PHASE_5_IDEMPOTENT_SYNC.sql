-- Phase 5: idempotent offline submissions for prayer and ministry forms.
alter table public.ccs_prayer_requests add column if not exists client_operation_id text;
alter table public.ccs_ministry_signups add column if not exists client_operation_id text;
create unique index if not exists ccs_prayer_requests_client_operation_uidx on public.ccs_prayer_requests (client_operation_id) where client_operation_id is not null;
create unique index if not exists ccs_ministry_signups_client_operation_uidx on public.ccs_ministry_signups (client_operation_id) where client_operation_id is not null;
comment on column public.ccs_prayer_requests.client_operation_id is 'Stable client outbox operation ID; prevents duplicate inserts after offline retry.';
comment on column public.ccs_ministry_signups.client_operation_id is 'Stable client outbox operation ID; prevents duplicate inserts after offline retry.';
