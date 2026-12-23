-- SCOC Bahri: secure Administration <-> Daily Church Leader channel
-- Run on the existing church Supabase project after taking a schema backup.
-- Existing ccs_* identifiers remain unchanged for compatibility with the current frontend.

begin;

-- Add the daily_leader role while preserving other existing role values.
do $$
declare c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.ccs_profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table public.ccs_profiles drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.ccs_profiles
  add constraint ccs_profiles_role_check
  check (role in ('admin','pastor','ministry_leader','daily_leader','editor','member'));

create table if not exists public.ccs_leader_channels (
  id uuid primary key default gen_random_uuid(),
  leader_id uuid not null references public.ccs_profiles(id) on delete restrict,
  service_date date not null,
  channel_title text not null default 'الإدارة وقائد اليوم',
  is_active boolean not null default true,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (leader_id, service_date)
);

create index if not exists ccs_leader_channels_leader_date_idx
  on public.ccs_leader_channels (leader_id, service_date desc);

create table if not exists public.ccs_leader_messages (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.ccs_leader_channels(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete restrict,
  body text not null check (length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  read_by uuid references auth.users(id) on delete set null
);

create index if not exists ccs_leader_messages_channel_created_idx
  on public.ccs_leader_messages (channel_id, created_at);

create schema if not exists private;

create or replace function private.scoc_is_channel_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.ccs_profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function private.scoc_is_assigned_daily_leader(p_channel_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.ccs_leader_channels
    where id = p_channel_id
      and leader_id = (select auth.uid())
      and is_active = true
      and service_date = (now() at time zone 'Africa/Khartoum')::date
  );
$$;

revoke all on function private.scoc_is_channel_admin() from public;
revoke all on function private.scoc_is_assigned_daily_leader(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.scoc_is_channel_admin() to authenticated;
grant execute on function private.scoc_is_assigned_daily_leader(uuid) to authenticated;

alter table public.ccs_leader_channels enable row level security;
alter table public.ccs_leader_messages enable row level security;

grant select, insert, update on public.ccs_leader_channels to authenticated;
grant select, insert, update on public.ccs_leader_messages to authenticated;

drop policy if exists "scoc admin manages leader channels" on public.ccs_leader_channels;
create policy "scoc admin manages leader channels"
on public.ccs_leader_channels for all to authenticated
using (private.scoc_is_channel_admin())
with check (
  private.scoc_is_channel_admin()
  and exists (
    select 1 from public.ccs_profiles p
    where p.id = leader_id and p.role = 'daily_leader'
  )
);

drop policy if exists "scoc daily leader reads assigned channel" on public.ccs_leader_channels;
create policy "scoc daily leader reads assigned channel"
on public.ccs_leader_channels for select to authenticated
using (leader_id = auth.uid() and is_active = true and service_date = (now() at time zone 'Africa/Khartoum')::date);

drop policy if exists "scoc participants read messages" on public.ccs_leader_messages;
create policy "scoc participants read messages"
on public.ccs_leader_messages for select to authenticated
using (
  private.scoc_is_channel_admin()
  or private.scoc_is_assigned_daily_leader(channel_id)
);

drop policy if exists "scoc participants send messages" on public.ccs_leader_messages;
create policy "scoc participants send messages"
on public.ccs_leader_messages for insert to authenticated
with check (
  sender_id = auth.uid()
  and (
    private.scoc_is_channel_admin()
    or private.scoc_is_assigned_daily_leader(channel_id)
  )
);

drop policy if exists "scoc recipients mark messages read" on public.ccs_leader_messages;
create policy "scoc recipients mark messages read"
on public.ccs_leader_messages for update to authenticated
using (
  private.scoc_is_channel_admin()
  or (
    private.scoc_is_assigned_daily_leader(channel_id)
    and sender_id <> auth.uid()
    and read_at is null
  )
)
with check (
  private.scoc_is_channel_admin()
  or (
    private.scoc_is_assigned_daily_leader(channel_id)
    and sender_id <> auth.uid()
    and read_by = auth.uid()
    and read_at is not null
  )
);

-- No DELETE policy: messages remain available for administrative follow-up.
-- Add messages to Supabase Realtime when the standard publication exists.
do $
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'ccs_leader_messages'
     ) then
    alter publication supabase_realtime add table public.ccs_leader_messages;
  end if;
end $;

commit;

-- Admin setup: after creating the leader's Auth account, assign the role:
-- update public.ccs_profiles set role='daily_leader' where id='LEADER_AUTH_USER_UUID';
-- Then create the channel from the SCOC Bahri admin interface using that UUID.
