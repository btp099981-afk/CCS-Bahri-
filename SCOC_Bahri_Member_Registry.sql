-- SCOC Bahri: private member registry and verified account claiming.
-- Import the church's approved member list from CSV through the admin console.
begin;

create table if not exists public.ccs_member_registry (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) between 5 and 180 and array_length(regexp_split_to_array(trim(full_name), '\\s+'),1) >= 4),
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
using (exists(select 1 from public.ccs_profiles p where p.id=(select auth.uid()) and p.role='admin' and p.is_active is distinct from false))
with check (exists(select 1 from public.ccs_profiles p where p.id=(select auth.uid()) and p.role='admin' and p.is_active is distinct from false));

create schema if not exists private;
grant usage on schema private to authenticated;

-- Keep the legacy pre-OTP RPC name for compatibility. It validates phone syntax only;
-- it does not reveal whether a number belongs to a church member or publisher.
create or replace function public.ccs_phone_is_approved(p_phone text)
returns boolean language sql immutable security invoker set search_path = ''
as $$ select coalesce(p_phone ~ '^[+][1-9][0-9]{7,14}$', false); $$;
revoke all on function public.ccs_phone_is_approved(text) from public;
grant execute on function public.ccs_phone_is_approved(text) to anon, authenticated;

create table if not exists private.ccs_member_claim_attempts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  attempts integer not null default 0,
  window_started_at timestamptz not null default now(),
  locked_until timestamptz
);
revoke all on private.ccs_member_claim_attempts from public, anon, authenticated;

create or replace function private.ccs_claim_member_identity_internal(p_membership_number text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  v_phone text;
  v_name text;
  v_registry_id uuid;
  v_attempts integer;
  v_window timestamptz;
  v_locked timestamptz;
begin
  if (select auth.uid()) is null then return false; end if;
  select u.phone into v_phone from auth.users u where u.id=(select auth.uid());
  if v_phone is null or length(trim(coalesce(p_membership_number,''))) < 2 then return false; end if;

  select a.attempts,a.window_started_at,a.locked_until
    into v_attempts,v_window,v_locked
    from private.ccs_member_claim_attempts a
    where a.user_id=(select auth.uid()) for update;
  if v_locked is not null and v_locked>now() then return false; end if;
  if v_window is null or v_window<now()-interval '1 hour' then
    insert into private.ccs_member_claim_attempts(user_id,attempts,window_started_at,locked_until)
    values((select auth.uid()),1,now(),null)
    on conflict(user_id) do update set attempts=1,window_started_at=now(),locked_until=null;
  else
    v_attempts:=coalesce(v_attempts,0)+1;
    update private.ccs_member_claim_attempts
      set attempts=v_attempts,locked_until=case when v_attempts>=5 then now()+interval '30 minutes' else null end
      where user_id=(select auth.uid());
    if v_attempts>=5 then return false; end if;
  end if;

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
  delete from private.ccs_member_claim_attempts where user_id=(select auth.uid());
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
