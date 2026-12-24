-- SCOC Bahri administration, prayer moderation and secretary delegation.
-- Apply this migration in the connected Supabase project's SQL editor.
begin;

create table if not exists public.ccs_prayer_moderators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  assigned_by uuid not null references auth.users(id),
  is_active boolean not null default true,
  assigned_at timestamptz not null default now()
);

alter table public.ccs_prayer_requests
  add column if not exists is_private boolean not null default true,
  add column if not exists is_approved boolean not null default false,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id);

-- The current prayer form intentionally collects no contact details. The table is empty.
alter table public.ccs_prayer_requests
  drop column if exists contact_info,
  drop column if exists consent_to_contact;

create or replace function public.ccs_can_review_prayers()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.ccs_profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and coalesce(p.is_active, true)
  ) or exists (
    select 1 from public.ccs_prayer_moderators m
    where m.user_id = auth.uid() and m.is_active
  );
$$;

alter table public.ccs_prayer_moderators enable row level security;
revoke all on public.ccs_prayer_moderators from public, anon;
grant select, insert, update, delete on public.ccs_prayer_moderators to authenticated;

drop policy if exists ccs_prayer_moderators_read_self on public.ccs_prayer_moderators;
create policy ccs_prayer_moderators_read_self
on public.ccs_prayer_moderators for select to authenticated
using (user_id = auth.uid() or exists (
  select 1 from public.ccs_profiles p
  where p.id = auth.uid() and p.role = 'admin' and coalesce(p.is_active, true)
));

drop policy if exists ccs_prayer_moderators_admin_manage on public.ccs_prayer_moderators;
create policy ccs_prayer_moderators_admin_manage
on public.ccs_prayer_moderators
for all to authenticated
using (
  exists (
    select 1 from public.ccs_profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and coalesce(p.is_active, true)
  )
)
with check (
  exists (
    select 1 from public.ccs_profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and coalesce(p.is_active, true)
  )
);

drop policy if exists "anyone can submit prayer request" on public.ccs_prayer_requests;
drop policy if exists ccs_prayers_owner_insert on public.ccs_prayer_requests;
drop policy if exists ccs_prayers_public_private_insert on public.ccs_prayer_requests;
create policy ccs_prayers_private_insert
on public.ccs_prayer_requests for insert to anon, authenticated
with check (is_private = true and (user_id is null or user_id = auth.uid()));

drop policy if exists "staff review prayer requests" on public.ccs_prayer_requests;
drop policy if exists "staff update prayer requests" on public.ccs_prayer_requests;
drop policy if exists ccs_prayers_private_read on public.ccs_prayer_requests;
create policy ccs_prayers_private_read
on public.ccs_prayer_requests for select to authenticated
using ((user_id is not null and user_id = auth.uid()) or public.ccs_can_review_prayers());

drop policy if exists ccs_prayers_admin_update on public.ccs_prayer_requests;
drop policy if exists ccs_prayers_secretary_update on public.ccs_prayer_requests;
create policy ccs_prayers_secretary_update
on public.ccs_prayer_requests for update to authenticated
using (public.ccs_can_review_prayers())
with check (public.ccs_can_review_prayers());

grant insert on public.ccs_prayer_requests to anon, authenticated;
grant select, update on public.ccs_prayer_requests to authenticated;
commit;
