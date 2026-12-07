-- CCS Bahri publisher permissions
-- Run this whole file in Supabase SQL Editor AFTER supabase_phase3.sql.

create table if not exists public.ccs_publisher_access (
  phone_e164 text primary key
    check (left(phone_e164, 1) = '+' and length(phone_e164) between 9 and 16),
  display_name text not null,
  permissions text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

alter table public.ccs_publisher_access enable row level security;

create or replace function public.ccs_can_publish(p_module text)
returns boolean
language sql
stable
security definer
set search_path = public
as $function$
  select
    exists (
      select 1
      from public.ccs_profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
    or exists (
      select 1
      from public.ccs_publisher_access a
      where a.phone_e164 = (auth.jwt() ->> 'phone')
        and a.is_active = true
        and p_module = any(a.permissions)
    );
$function$;

revoke all on function public.ccs_can_publish(text) from public;
grant execute on function public.ccs_can_publish(text) to authenticated;

drop policy if exists ccs_publisher_self_read on public.ccs_publisher_access;
create policy ccs_publisher_self_read
on public.ccs_publisher_access
for select to authenticated
using (
  phone_e164 = (auth.jwt() ->> 'phone')
  or exists (
    select 1 from public.ccs_profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

drop policy if exists ccs_publisher_admin_insert on public.ccs_publisher_access;
create policy ccs_publisher_admin_insert
on public.ccs_publisher_access
for insert to authenticated
with check (
  exists (select 1 from public.ccs_profiles p
          where p.id = auth.uid() and p.role = 'admin')
);

drop policy if exists ccs_publisher_admin_update on public.ccs_publisher_access;
create policy ccs_publisher_admin_update
on public.ccs_publisher_access
for update to authenticated
using (
  exists (select 1 from public.ccs_profiles p
          where p.id = auth.uid() and p.role = 'admin')
)
with check (
  exists (select 1 from public.ccs_profiles p
          where p.id = auth.uid() and p.role = 'admin')
);

drop policy if exists ccs_publisher_admin_delete on public.ccs_publisher_access;
create policy ccs_publisher_admin_delete
on public.ccs_publisher_access
for delete to authenticated
using (
  exists (select 1 from public.ccs_profiles p
          where p.id = auth.uid() and p.role = 'admin')
);

grant select, insert, update, delete
on public.ccs_publisher_access to authenticated;

-- Add publisher write permissions only to tables that already exist.
do $block$
declare
  item record;
begin
  for item in
    select *
    from (values
      ('ccs_activities', 'activities'),
      ('ccs_hymns', 'hymns'),
      ('ccs_guides', 'guides'),
      ('ccs_knowledge_posts', 'knowledge'),
      ('ccs_memory_challenges', 'memory'),
      ('ccs_sermons', 'sermons'),
      ('ccs_library_items', 'library'),
      ('ccs_ministry_opportunities', 'ministries'),
      ('ccs_bulletins', 'bulletins')
    ) as module_list(table_name, module_name)
  loop
    if to_regclass('public.' || item.table_name) is not null then
      execute format(
        'drop policy if exists %I on public.%I',
        item.table_name || '_publisher_insert',
        item.table_name
      );
      execute format(
        'drop policy if exists %I on public.%I',
        item.table_name || '_publisher_update',
        item.table_name
      );
      execute format(
        'drop policy if exists %I on public.%I',
        item.table_name || '_publisher_delete',
        item.table_name
      );

      execute format(
        'create policy %I on public.%I for insert to authenticated with check (public.ccs_can_publish(%L))',
        item.table_name || '_publisher_insert',
        item.table_name,
        item.module_name
      );
      execute format(
        'create policy %I on public.%I for update to authenticated using (public.ccs_can_publish(%L)) with check (public.ccs_can_publish(%L))',
        item.table_name || '_publisher_update',
        item.table_name,
        item.module_name,
        item.module_name
      );
      execute format(
        'create policy %I on public.%I for delete to authenticated using (public.ccs_can_publish(%L))',
        item.table_name || '_publisher_delete',
        item.table_name,
        item.module_name
      );
      execute format(
        'grant select, insert, update, delete on public.%I to authenticated',
        item.table_name
      );
    end if;
  end loop;
end;
$block$;

-- Anonymous sign-in is not enabled or required by this script.
