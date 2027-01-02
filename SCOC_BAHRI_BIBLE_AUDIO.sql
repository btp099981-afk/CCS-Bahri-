-- SCOC Bahri chapter audio catalog. Audio is optional per translation/chapter.
begin;

create table if not exists public.ccs_bible_chapter_audio (
  id uuid primary key default gen_random_uuid(),
  translation_id uuid not null references public.ccs_bible_translations(id) on delete cascade,
  book_id smallint not null references public.ccs_bible_books(id) on delete cascade,
  chapter_number smallint not null check (chapter_number > 0),
  language_code text not null default 'ar',
  audio_url text not null,
  duration_seconds integer,
  file_size_bytes bigint,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(translation_id,book_id,chapter_number,language_code)
);

create index if not exists ccs_bible_chapter_audio_lookup_idx
  on public.ccs_bible_chapter_audio(translation_id,book_id,chapter_number,language_code,is_published);

alter table public.ccs_bible_chapter_audio enable row level security;
revoke all on public.ccs_bible_chapter_audio from anon,authenticated;
grant select on public.ccs_bible_chapter_audio to anon,authenticated;
grant insert,update,delete on public.ccs_bible_chapter_audio to authenticated;

drop policy if exists ccs_bible_chapter_audio_public_read on public.ccs_bible_chapter_audio;
create policy ccs_bible_chapter_audio_public_read
  on public.ccs_bible_chapter_audio for select to anon,authenticated
  using (is_published=true);

drop policy if exists ccs_bible_chapter_audio_owner_manage on public.ccs_bible_chapter_audio;
create policy ccs_bible_chapter_audio_owner_manage
  on public.ccs_bible_chapter_audio for all to authenticated
  using (public.ccs_is_admin())
  with check (public.ccs_is_admin());

commit;
