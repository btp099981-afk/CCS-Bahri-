-- SCOC Bahri: member-only church events and activities.
begin;

create or replace function private.ccs_is_verified_member()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.ccs_member_registry m
    where m.user_id=(select auth.uid()) and m.is_active=true
  );
$$;
revoke all on function private.ccs_is_verified_member() from public, anon;
grant execute on function private.ccs_is_verified_member() to authenticated;

alter table public.ccs_events
  add column if not exists audience text not null default 'all';
alter table public.ccs_events
  drop constraint if exists ccs_events_audience_check;
alter table public.ccs_events
  add constraint ccs_events_audience_check
  check (audience in ('all','members'));

drop policy if exists "public read published events" on public.ccs_events;
create policy ccs_events_public_read on public.ccs_events
for select to anon
using ((is_published=true and audience='all') or ccs_is_staff());
create policy ccs_events_member_read on public.ccs_events
for select to authenticated
using (
  ccs_is_staff()
  or (is_published=true and audience='all')
  or (is_published=true and audience='members' and private.ccs_is_verified_member())
);

alter table public.ccs_activities
  add column if not exists audience text not null default 'all';
alter table public.ccs_activities
  drop constraint if exists ccs_activities_audience_check;
alter table public.ccs_activities
  add constraint ccs_activities_audience_check
  check (audience in ('all','members'));

drop policy if exists ccs_activities_read on public.ccs_activities;
create policy ccs_activities_public_read on public.ccs_activities
for select to anon
using ((status='published' and audience='all') or ccs_is_admin());
create policy ccs_activities_member_read on public.ccs_activities
for select to authenticated
using (
  ccs_is_admin()
  or (status='published' and audience='all')
  or (status='published' and audience='members' and private.ccs_is_verified_member())
);

commit;
