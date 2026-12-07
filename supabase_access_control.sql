-- CCS Bahri: public browsing + manually approved publisher access
-- Run once in Supabase SQL Editor. Configure Phone provider + SMS OTP separately.
create table if not exists public.ccs_publisher_access (
  phone_e164 text primary key check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  display_name text not null,
  permissions text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
alter table public.ccs_publisher_access enable row level security;

create or replace function public.ccs_phone_is_approved(p_phone text)
returns boolean language sql stable security definer set search_path=public
as $$
  select exists (
    select 1 from public.ccs_publisher_access a
    where a.phone_e164 = p_phone and a.is_active = true
  );
$$;
revoke all on function public.ccs_phone_is_approved(text) from public;
grant execute on function public.ccs_phone_is_approved(text) to anon, authenticated;

create or replace function public.ccs_can_publish(p_module text)
returns boolean language sql stable security definer set search_path=public
as $$
  select public.ccs_is_admin() or exists (
    select 1 from public.ccs_publisher_access a
    where a.phone_e164 = (auth.jwt() ->> 'phone')
      and a.is_active = true
      and p_module = any(a.permissions)
  );
$$;
revoke all on function public.ccs_can_publish(text) from public;
grant execute on function public.ccs_can_publish(text) to authenticated;

drop policy if exists ccs_publisher_self_or_admin on public.ccs_publisher_access;
create policy ccs_publisher_self_or_admin on public.ccs_publisher_access
for select to authenticated
using (phone_e164 = (auth.jwt() ->> 'phone') or public.ccs_is_admin());
drop policy if exists ccs_publisher_admin_manage on public.ccs_publisher_access;
create policy ccs_publisher_admin_manage on public.ccs_publisher_access
for all to authenticated
using (public.ccs_is_admin()) with check (public.ccs_is_admin());

-- Remove broad admin-only write policies and replace with module-specific publisher permissions.
do $$
declare t text; p text;
begin
  for t,p in select * from (values
    ('ccs_activities','activities'),
    ('ccs_hymns','hymns'),
    ('ccs_guides','guides'),
    ('ccs_knowledge_posts','knowledge'),
    ('ccs_memory_challenges','memory'),
    ('ccs_sermons','sermons'),
    ('ccs_library_items','library'),
    ('ccs_ministry_opportunities','ministries')
  ) as x(table_name,module_name)
  loop
    -- Phase 3 may not have created every optional module table yet.
    -- Skip missing relations instead of aborting the whole access-control setup.
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists %I on public.%I', t||'_admin', t);
      execute format('drop policy if exists %I on public.%I', t||'_publisher_insert', t);
      execute format('drop policy if exists %I on public.%I', t||'_publisher_update', t);
      execute format('drop policy if exists %I on public.%I', t||'_publisher_delete', t);
      execute format('create policy %I on public.%I for insert to authenticated with check (public.ccs_can_publish(%L))', t||'_publisher_insert', t, p);
      execute format('create policy %I on public.%I for update to authenticated using (public.ccs_can_publish(%L)) with check (public.ccs_can_publish(%L))', t||'_publisher_update', t, p, p);
      execute format('create policy %I on public.%I for delete to authenticated using (public.ccs_can_publish(%L))', t||'_publisher_delete', t, p);
      execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    end if;
  end loop;
end $$;

grant select on public.ccs_publisher_access to authenticated;
grant insert, update, delete on public.ccs_publisher_access to authenticated;

-- Public users can browse published content through the existing anon SELECT grants and RLS read policies.
