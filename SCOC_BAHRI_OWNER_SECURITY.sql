-- SCOC Bahri owner-only administration hardening.
-- Run in the SCOC Bahri Supabase project after the existing Phase 3/4 and
-- member-registry/messaging/daily-leader migrations. Never run against Clinova.

begin;

create or replace function public.ccs_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'btp099981@gmail.com'
    and exists (
      select 1
      from public.ccs_profiles p
      where p.id = (select auth.uid())
        and p.role = 'admin'
        and p.is_active is distinct from false
    );
$$;

revoke all on function public.ccs_is_admin() from public, anon;
grant execute on function public.ccs_is_admin() to authenticated;

create or replace function public.ccs_can_publish(p_module text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.ccs_is_admin()
    or (
      exists (
        select 1 from public.ccs_profiles p
        where p.id = (select auth.uid())
          and p.is_active is distinct from false
      )
      and exists (
        select 1
        from public.ccs_publisher_access a
        where a.phone_e164 = (auth.jwt() ->> 'phone')
          and a.is_active = true
          and p_module = any(a.permissions)
      )
    );
$$;

revoke all on function public.ccs_can_publish(text) from public, anon;
grant execute on function public.ccs_can_publish(text) to authenticated;

create or replace function private.scoc_is_channel_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.ccs_is_admin();
$$;

revoke all on function private.scoc_is_channel_admin() from public, anon;
grant execute on function private.scoc_is_channel_admin() to authenticated;

do $$
begin
  if to_regclass('public.ccs_publisher_access') is not null then
    execute 'drop policy if exists ccs_publisher_self_read on public.ccs_publisher_access';
    execute 'create policy ccs_publisher_self_read on public.ccs_publisher_access for select to authenticated using (phone_e164 = (auth.jwt() ->> ''phone'') or public.ccs_is_admin())';
    execute 'drop policy if exists ccs_publisher_admin_insert on public.ccs_publisher_access';
    execute 'create policy ccs_publisher_admin_insert on public.ccs_publisher_access for insert to authenticated with check (public.ccs_is_admin())';
    execute 'drop policy if exists ccs_publisher_admin_update on public.ccs_publisher_access';
    execute 'create policy ccs_publisher_admin_update on public.ccs_publisher_access for update to authenticated using (public.ccs_is_admin()) with check (public.ccs_is_admin())';
    execute 'drop policy if exists ccs_publisher_admin_delete on public.ccs_publisher_access';
    execute 'create policy ccs_publisher_admin_delete on public.ccs_publisher_access for delete to authenticated using (public.ccs_is_admin())';
  end if;

  if to_regclass('public.ccs_member_registry') is not null then
    execute 'drop policy if exists ccs_member_registry_admin_all on public.ccs_member_registry';
    execute 'create policy ccs_member_registry_admin_all on public.ccs_member_registry for all to authenticated using (public.ccs_is_admin()) with check (public.ccs_is_admin())';
  end if;

  if to_regclass('public.ccs_broadcasts') is not null then
    execute 'drop policy if exists ccs_broadcasts_admin_read on public.ccs_broadcasts';
    execute 'create policy ccs_broadcasts_admin_read on public.ccs_broadcasts for select to authenticated using (public.ccs_is_admin())';
  end if;

  if to_regclass('public.ccs_app_feedback') is not null then
    execute 'drop policy if exists ccs_feedback_read_public_approved on public.ccs_app_feedback';
    execute 'create policy ccs_feedback_read_public_approved on public.ccs_app_feedback for select to anon, authenticated using (moderation_status = ''approved'' or user_id = (select auth.uid()) or public.ccs_is_admin())';
    execute 'drop policy if exists ccs_feedback_admin_moderate on public.ccs_app_feedback';
    execute 'create policy ccs_feedback_admin_moderate on public.ccs_app_feedback for update to authenticated using (public.ccs_is_admin()) with check (public.ccs_is_admin())';
  end if;
end;
$$;

-- Harden existing private RPCs that performed a direct role='admin' test.
-- Rewriting only the exact role predicate preserves each RPC's other checks.
do $$
declare
  item record;
  definition text;
  revised text;
begin
  for item in
    select p.oid, n.nspname, p.proname,
           pg_get_function_identity_arguments(p.oid) as args
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'private'
      and p.proname in (
        'ccs_send_broadcast_internal',
        'ccs_list_broadcasts_internal'
      )
  loop
    definition := pg_get_functiondef(item.oid);
    revised := replace(definition, 'p.role = ''admin''', 'public.ccs_is_admin()');
    revised := replace(revised, 'p.role=''admin''', 'public.ccs_is_admin()');
    if revised <> definition then
      execute revised;
    end if;
  end loop;
end;
$$;

commit;

-- Verification (run after commit):
-- select public.ccs_is_admin() as current_session_is_owner;
-- Expected true only for the owner email with an active admin profile.
