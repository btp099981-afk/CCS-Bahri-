-- CCS Bahri Phase 4: activities, files, announcements and voluntary support
-- Run once in Supabase SQL Editor. This does not require or collect payment proofs.
-- Delegated publishers can submit drafts only; the church admin controls public publishing.

create table if not exists public.ccs_announcements (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 body text not null default '',
 audience text not null default 'all' check (audience in ('all','publishers')),
 attachment_url text,
 status text not null default 'draft' check (status in ('draft','published','archived')),
 created_by uuid references auth.users(id) on delete set null,
 published_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.ccs_announcements enable row level security;
drop policy if exists ccs_announcements_public_read on public.ccs_announcements;
create policy ccs_announcements_public_read on public.ccs_announcements for select to anon,authenticated using (status='published' and audience='all');
drop policy if exists ccs_announcements_admin_read on public.ccs_announcements;
create policy ccs_announcements_admin_read on public.ccs_announcements for select to authenticated using (public.ccs_is_admin() or created_by=auth.uid());
drop policy if exists ccs_announcements_admin_all on public.ccs_announcements;
create policy ccs_announcements_admin_all on public.ccs_announcements for all to authenticated using (public.ccs_is_admin()) with check (public.ccs_is_admin());
drop policy if exists ccs_announcements_publisher_insert on public.ccs_announcements;
create policy ccs_announcements_publisher_insert on public.ccs_announcements for insert to authenticated with check (public.ccs_can_publish('announcements') and created_by=auth.uid() and status='draft');
drop policy if exists ccs_announcements_publisher_update on public.ccs_announcements;
create policy ccs_announcements_publisher_update on public.ccs_announcements for update to authenticated using (public.ccs_can_publish('announcements') and created_by=auth.uid() and status='draft') with check (public.ccs_can_publish('announcements') and created_by=auth.uid() and status='draft');
grant select on public.ccs_announcements to anon,authenticated;
grant insert,update,delete on public.ccs_announcements to authenticated;

create table if not exists public.ccs_support_campaigns (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 purpose text not null default '',
 details text not null default '',
 status text not null default 'draft' check (status in ('draft','active','closed')),
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.ccs_support_accounts (
 id uuid primary key default gen_random_uuid(),
 bank_name text not null,
 account_name text not null,
 account_number text not null,
 branch text not null default '',
 currency text not null default 'SDG',
 instructions text not null default '',
 is_active boolean not null default true,
 display_order integer not null default 0,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
alter table public.ccs_support_campaigns enable row level security;
alter table public.ccs_support_accounts enable row level security;
drop policy if exists ccs_support_campaigns_public_read on public.ccs_support_campaigns;
create policy ccs_support_campaigns_public_read on public.ccs_support_campaigns for select to anon,authenticated using (status='active');
drop policy if exists ccs_support_campaigns_admin_all on public.ccs_support_campaigns;
create policy ccs_support_campaigns_admin_all on public.ccs_support_campaigns for all to authenticated using (public.ccs_is_admin()) with check (public.ccs_is_admin());
drop policy if exists ccs_support_accounts_public_read on public.ccs_support_accounts;
create policy ccs_support_accounts_public_read on public.ccs_support_accounts for select to anon,authenticated using (is_active=true);
drop policy if exists ccs_support_accounts_admin_all on public.ccs_support_accounts;
create policy ccs_support_accounts_admin_all on public.ccs_support_accounts for all to authenticated using (public.ccs_is_admin()) with check (public.ccs_is_admin());
grant select on public.ccs_support_campaigns,public.ccs_support_accounts to anon,authenticated;
grant insert,update,delete on public.ccs_support_campaigns,public.ccs_support_accounts to authenticated;

-- Public files are readable by visitors; only signed-in, explicitly authorized publishers/admins can upload.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('ccs-public-files','ccs-public-files',true,20971520,
 array['application/pdf','image/jpeg','image/png','image/webp','audio/mpeg','audio/mp4','audio/ogg','video/mp4'])
on conflict (id) do update set public=true,file_size_limit=20971520,
 allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists ccs_public_files_read on storage.objects;
create policy ccs_public_files_read on storage.objects for select to anon,authenticated using (bucket_id='ccs-public-files');
drop policy if exists ccs_public_files_insert on storage.objects;
create policy ccs_public_files_insert on storage.objects for insert to authenticated with check (
 bucket_id='ccs-public-files'
 and (storage.foldername(name))[1]=auth.uid()::text
 and public.ccs_can_publish((storage.foldername(name))[2])
);
drop policy if exists ccs_public_files_update on storage.objects;
create policy ccs_public_files_update on storage.objects for update to authenticated using (
 bucket_id='ccs-public-files' and ((storage.foldername(name))[1]=auth.uid()::text or public.ccs_is_admin())
) with check (bucket_id='ccs-public-files' and ((storage.foldername(name))[1]=auth.uid()::text or public.ccs_is_admin()));
drop policy if exists ccs_public_files_delete on storage.objects;
create policy ccs_public_files_delete on storage.objects for delete to authenticated using (
 bucket_id='ccs-public-files' and ((storage.foldername(name))[1]=auth.uid()::text or public.ccs_is_admin())
);

-- Tighten delegated publishing: submissions stay drafts until the church admin reviews them.
do $$
declare r record;
begin
 for r in select * from (values
  ('ccs_activities','activities'),('ccs_bulletins','bulletins'),('ccs_hymns','hymns'),
  ('ccs_guides','guides'),('ccs_knowledge_posts','knowledge'),('ccs_memory_challenges','memory'),
  ('ccs_sermons','sermons'),('ccs_library_items','library'),('ccs_ministry_opportunities','ministries')
 ) as x(tbl,perm)
 loop
  if to_regclass('public.'||r.tbl) is not null then
   execute format('drop policy if exists %I on public.%I',r.tbl||'_publisher_insert',r.tbl);
   execute format('drop policy if exists %I on public.%I',r.tbl||'_publisher_update',r.tbl);
   execute format('drop policy if exists %I on public.%I',r.tbl||'_publisher_delete',r.tbl);
   execute format('create policy %I on public.%I for insert to authenticated with check (public.ccs_can_publish(%L) and created_by=auth.uid() and status=''draft'')',r.tbl||'_publisher_insert',r.tbl,r.perm);
   execute format('create policy %I on public.%I for update to authenticated using (public.ccs_can_publish(%L) and created_by=auth.uid() and status=''draft'') with check (public.ccs_can_publish(%L) and created_by=auth.uid() and status=''draft'')',r.tbl||'_publisher_update',r.tbl,r.perm,r.perm);
   execute format('create policy %I on public.%I for delete to authenticated using (public.ccs_can_publish(%L) and created_by=auth.uid() and status=''draft'')',r.tbl||'_publisher_delete',r.tbl,r.perm);
  end if;
 end loop;
end $$;

-- Existing delegated accounts need this permission explicitly assigned by the admin to submit announcement drafts.
-- No donor proof, subscription, payment request or financial credential is collected by this module.
