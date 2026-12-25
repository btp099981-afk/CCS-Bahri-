-- SCOC Bahri regional and non-financial support options.
-- Apply after owner_only_admin_access in the SCOC Bahri Supabase project.

begin;

alter table public.ccs_support_accounts
  add column if not exists country_code text not null default 'SD',
  add column if not exists method_type text not null default 'bank',
  add column if not exists provider_name text not null default '';

alter table public.ccs_support_campaigns
  add column if not exists country_code text not null default 'ALL',
  add column if not exists support_types text[] not null default array['financial']::text[];

create table if not exists public.ccs_support_opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 3 and 180),
  country_code text not null default 'ALL',
  support_type text not null check (support_type in (
    'volunteer','marketing','publishing','translation','prayer',
    'technical','education','logistics','financial','other'
  )),
  description text not null default '',
  contact_instructions text not null default '',
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ccs_support_opportunities_region_idx
  on public.ccs_support_opportunities(country_code, support_type, is_active, display_order);

alter table public.ccs_support_opportunities enable row level security;
revoke all on public.ccs_support_opportunities from anon, authenticated;
grant select on public.ccs_support_opportunities to anon, authenticated;
grant insert, update, delete on public.ccs_support_opportunities to authenticated;

drop policy if exists ccs_support_opportunities_public_read on public.ccs_support_opportunities;
create policy ccs_support_opportunities_public_read
  on public.ccs_support_opportunities for select to anon, authenticated
  using (is_active = true);

drop policy if exists ccs_support_opportunities_owner_manage on public.ccs_support_opportunities;
create policy ccs_support_opportunities_owner_manage
  on public.ccs_support_opportunities for all to authenticated
  using (public.ccs_is_admin())
  with check (public.ccs_is_admin());

commit;
