-- Add weekly digital bulletin module to CCS Bahri
create table if not exists public.ccs_bulletins (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 issue_date date not null default current_date,
 intro text not null default '',
 pdf_url text,
 cover_url text,
 status text not null default 'draft' check(status in ('draft','published')),
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
alter table public.ccs_bulletins enable row level security;
drop policy if exists ccs_bulletins_public_read on public.ccs_bulletins;
create policy ccs_bulletins_public_read on public.ccs_bulletins for select to anon,authenticated using(status='published' or public.ccs_is_admin());
drop policy if exists ccs_bulletins_admin on public.ccs_bulletins;
create policy ccs_bulletins_admin on public.ccs_bulletins for all to authenticated using(public.ccs_is_admin()) with check(public.ccs_is_admin());
drop policy if exists ccs_bulletins_publisher_insert on public.ccs_bulletins;
create policy ccs_bulletins_publisher_insert on public.ccs_bulletins for insert to authenticated with check(public.ccs_can_publish('bulletins'));
drop policy if exists ccs_bulletins_publisher_update on public.ccs_bulletins;
create policy ccs_bulletins_publisher_update on public.ccs_bulletins for update to authenticated using(public.ccs_can_publish('bulletins')) with check(public.ccs_can_publish('bulletins'));
drop policy if exists ccs_bulletins_publisher_delete on public.ccs_bulletins;
create policy ccs_bulletins_publisher_delete on public.ccs_bulletins for delete to authenticated using(public.ccs_can_publish('bulletins'));
grant select on public.ccs_bulletins to anon,authenticated;
grant insert,update,delete on public.ccs_bulletins to authenticated;
