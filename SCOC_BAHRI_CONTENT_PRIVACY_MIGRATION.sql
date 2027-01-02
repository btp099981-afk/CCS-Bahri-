-- SCOC Bahri content and privacy migration.
begin;

alter table public.ccs_hymns
  add column if not exists composer_name text,
  add column if not exists performer_name text,
  add column if not exists language_code text not null default 'ar',
  add column if not exists published_year integer,
  add column if not exists media_type text not null default 'audio'
    check (media_type in ('audio','image','pdf','text')),
  add column if not exists image_url text,
  add column if not exists document_url text,
  add column if not exists external_url text;

create index if not exists ccs_hymns_media_type_idx
  on public.ccs_hymns (media_type, status, created_at desc);

-- Prayer requests are submitted by visitors as well as signed-in users.
-- No contact details are collected or required; requests remain private.
alter table public.ccs_prayer_requests
  add column if not exists is_private boolean not null default true;

update public.ccs_prayer_requests set is_private = true;

grant insert on public.ccs_prayer_requests to anon;
grant select, insert, update, delete on public.ccs_prayer_requests to authenticated;

drop policy if exists ccs_prayers_public_private_insert on public.ccs_prayer_requests;
create policy ccs_prayers_public_private_insert
  on public.ccs_prayer_requests for insert to anon, authenticated
  with check (is_private = true and (user_id is null or user_id = (select auth.uid())));

drop policy if exists ccs_prayers_private_read on public.ccs_prayer_requests;
create policy ccs_prayers_private_read
  on public.ccs_prayer_requests for select to authenticated
  using ((user_id is not null and user_id = (select auth.uid())) or public.ccs_is_admin());

commit;
