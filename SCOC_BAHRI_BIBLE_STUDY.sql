-- SCOC Bahri Bible study: reviewed explanations and assigned editors.
-- Apply after owner_only_admin_access and the existing Bible module.

begin;

alter table public.ccs_bible_dictionary
  add column if not exists term text,
  add column if not exists language_code text not null default 'ar',
  add column if not exists original_word text,
  add column if not exists transliteration text,
  add column if not exists strong_number text,
  add column if not exists definition text,
  add column if not exists source_name text,
  add column if not exists license_notice text;

create index if not exists ccs_bible_dictionary_term_idx
  on public.ccs_bible_dictionary using gin (to_tsvector('simple', coalesce(term,'') || ' ' || title || ' ' || body));

create table if not exists public.ccs_bible_editor_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  can_translate boolean not null default true,
  can_review boolean not null default false,
  is_active boolean not null default true,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.ccs_bible_editor_access enable row level security;
revoke all on public.ccs_bible_editor_access from anon, authenticated;
grant select, insert, update, delete on public.ccs_bible_editor_access to authenticated;

drop policy if exists ccs_bible_editor_access_owner_manage on public.ccs_bible_editor_access;
create policy ccs_bible_editor_access_owner_manage
  on public.ccs_bible_editor_access for all to authenticated
  using (public.ccs_is_admin())
  with check (public.ccs_is_admin());

drop policy if exists ccs_bible_editor_access_self_read on public.ccs_bible_editor_access;
create policy ccs_bible_editor_access_self_read
  on public.ccs_bible_editor_access for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.ccs_bible_can_translate()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.ccs_bible_editor_access a
    where a.user_id = (select auth.uid())
      and a.is_active = true
      and a.can_translate = true
  );
$$;

create or replace function public.ccs_bible_can_review()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.ccs_bible_editor_access a
    where a.user_id = (select auth.uid())
      and a.is_active = true
      and a.can_review = true
  );
$$;

revoke all on function public.ccs_bible_can_translate() from public, anon;
revoke all on function public.ccs_bible_can_review() from public, anon;
grant execute on function public.ccs_bible_can_translate() to authenticated;
grant execute on function public.ccs_bible_can_review() to authenticated;

create table if not exists public.ccs_bible_explanations (
  id uuid primary key default gen_random_uuid(),
  translation_id uuid not null references public.ccs_bible_translations(id) on delete cascade,
  book_id smallint not null references public.ccs_bible_books(id) on delete cascade,
  chapter_number integer not null check (chapter_number > 0),
  verse_number integer not null check (verse_number > 0),
  language_code text not null default 'ar',
  title text not null check (length(trim(title)) between 3 and 180),
  body text not null check (length(trim(body)) between 20 and 12000),
  status text not null default 'draft' check (status in ('draft','review','published','archived')),
  editor_notes text not null default '',
  created_by uuid not null references auth.users(id) on delete restrict,
  reviewed_by uuid references auth.users(id) on delete set null,
  published_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(translation_id,book_id,chapter_number,verse_number,language_code)
);

create index if not exists ccs_bible_explanations_reference_idx
  on public.ccs_bible_explanations(translation_id,book_id,chapter_number,verse_number,language_code,status);

alter table public.ccs_bible_explanations enable row level security;
revoke all on public.ccs_bible_explanations from anon, authenticated;
grant select on public.ccs_bible_explanations to anon, authenticated;
grant insert, update, delete on public.ccs_bible_explanations to authenticated;

drop policy if exists ccs_bible_explanations_public_read on public.ccs_bible_explanations;
create policy ccs_bible_explanations_public_read
  on public.ccs_bible_explanations for select to anon, authenticated
  using (status = 'published');

drop policy if exists ccs_bible_explanations_editor_read on public.ccs_bible_explanations;
create policy ccs_bible_explanations_editor_read
  on public.ccs_bible_explanations for select to authenticated
  using (
    created_by = (select auth.uid())
    or public.ccs_bible_can_translate()
    or public.ccs_bible_can_review()
    or public.ccs_is_admin()
  );

drop policy if exists ccs_bible_explanations_editor_insert on public.ccs_bible_explanations;
create policy ccs_bible_explanations_editor_insert
  on public.ccs_bible_explanations for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and (public.ccs_is_admin() or public.ccs_bible_can_translate())
    and status in ('draft','review')
  );

drop policy if exists ccs_bible_explanations_editor_update on public.ccs_bible_explanations;
create policy ccs_bible_explanations_editor_update
  on public.ccs_bible_explanations for update to authenticated
  using (
    public.ccs_is_admin()
    or (created_by = (select auth.uid()) and public.ccs_bible_can_translate() and status in ('draft','review'))
    or public.ccs_bible_can_review()
  )
  with check (
    public.ccs_is_admin()
    or (created_by = (select auth.uid()) and public.ccs_bible_can_translate() and status in ('draft','review'))
    or (public.ccs_bible_can_review() and status in ('draft','review'))
  );

drop policy if exists ccs_bible_explanations_owner_delete on public.ccs_bible_explanations;
create policy ccs_bible_explanations_owner_delete
  on public.ccs_bible_explanations for delete to authenticated
  using (public.ccs_is_admin());

commit;
