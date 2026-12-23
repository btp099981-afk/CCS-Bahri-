-- SCOC Bahri: private member registry and verified account claiming.
-- Import the church's approved member list from CSV through the admin console.
begin;

create table if not exists public.ccs_member_registry (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) between 5 and 180),
  phone_e164 text not null unique check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  membership_number text not null unique check (length(trim(membership_number)) between 2 and 64),
  user_id uuid unique references auth.users(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ccs_member_registry_name_idx
  on public.ccs_member_registry using gin (to_tsvector('simple', full_name));

alter table public.ccs_member_registry enable row level security;
revoke all on public.ccs_member_registry from anon, authenticated;
grant select, insert, update, delete on public.ccs_member_registry to authenticated;

drop policy if exists ccs_member_registry_admin_all on public.ccs_member_registry;
create policy ccs_member_registry_admin_all on public.ccs_member_registry
for all to authenticated
using (exists(select 1 from public.ccs_profiles p where p.id=(select auth.uid()) and p.role='admin'))
with check (exists(select 1 from public.ccs_profiles p where p.id=(select auth.uid()) and p.role='admin'));

create schema if not exists private;
grant usage on schema private to anon, authenticated;

-- This internal lookup returns only a boolean and never exposes registry rows.
create or replace function private.ccs_phone_is_approved_internal(p_phone text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.ccs_publisher_access a
    where a.phone_e164 = p_phone and a.is_active = true
  ) or exists (
    select 1 from public.ccs_member_registry m
    where m.phone_e164 = p_phone and m.is_active = true
  );
$$;
revoke all on function private.ccs_phone_is_approved_internal(text) from public;
grant execute on function private.ccs_phone_is_approved_internal(text) to anon, authenticated;

-- Keep the existing public RPC name used by the login screen, but make it invoker-only.
create or replace function public.ccs_phone_is_approved(p_phone text)
returns boolean language sql stable security invoker set search_path = ''
as $$ select private.ccs_phone_is_approved_internal(p_phone); $$;
revoke all on function public.ccs_phone_is_approved(text) from public;
grant execute on function public.ccs_phone_is_approved(text) to anon, authenticated;

create or replace function private.ccs_claim_member_identity_internal(p_membership_number text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  v_phone text;
  v_name text;
  v_registry_id uuid;
begin
  if (select auth.uid()) is null then return false; end if;
  select u.phone into v_phone from auth.users u where u.id=(select auth.uid());
  if v_phone is null or length(trim(coalesce(p_membership_number,''))) < 2 then return false; end if;

  select m.id,m.full_name into v_registry_id,v_name
  from public.ccs_member_registry m
  where m.phone_e164=v_phone
    and m.membership_number=trim(p_membership_number)
    and m.is_active=true
    and (m.user_id is null or m.user_id=(select auth.uid()))
  for update;

  if v_registry_id is null then return false; end if;
  update public.ccs_member_registry
    set user_id=(select auth.uid()),updated_at=now()
    where id=v_registry_id;
  update public.ccs_profiles
    set display_name=v_name
    where id=(select auth.uid());
  return true;
end;
$$;
revoke all on function private.ccs_claim_member_identity_internal(text) from public, anon;
grant execute on function private.ccs_claim_member_identity_internal(text) to authenticated;

create or replace function public.ccs_claim_member_identity(p_membership_number text)
returns boolean language sql security invoker set search_path = ''
as $$ select private.ccs_claim_member_identity_internal(p_membership_number); $$;
revoke all on function public.ccs_claim_member_identity(text) from public, anon;
grant execute on function public.ccs_claim_member_identity(text) to authenticated;

create or replace function public.ccs_member_registry_touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at=now();
  return new;
end;
$$;
drop trigger if exists ccs_member_registry_touch_updated_at on public.ccs_member_registry;
create trigger ccs_member_registry_touch_updated_at
before update on public.ccs_member_registry
for each row execute function public.ccs_member_registry_touch_updated_at();

commit;
