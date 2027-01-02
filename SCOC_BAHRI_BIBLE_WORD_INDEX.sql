-- SCOC Bahri: searchable concordance for every word in the installed Bible translation.
-- This indexes words and verse locations; it does NOT invent dictionary definitions.
begin;

create table if not exists public.ccs_bible_word_index (
  id bigserial primary key,
  translation_id uuid not null references public.ccs_bible_translations(id) on delete cascade,
  normalized_word text not null,
  display_word text not null,
  occurrence_count bigint not null default 0,
  sample_references text[] not null default '{}',
  updated_at timestamptz not null default now(),
  unique (translation_id, normalized_word)
);

create index if not exists ccs_bible_word_index_search_idx
  on public.ccs_bible_word_index (translation_id, normalized_word text_pattern_ops);

alter table public.ccs_bible_word_index enable row level security;
revoke all on public.ccs_bible_word_index from public;
grant select on public.ccs_bible_word_index to anon, authenticated;

drop policy if exists ccs_bible_word_index_public_read on public.ccs_bible_word_index;
create policy ccs_bible_word_index_public_read
  on public.ccs_bible_word_index for select to anon, authenticated using (true);

create or replace function public.ccs_bible_normalize_word(input_word text)
returns text language sql immutable parallel safe
as $$
  select regexp_replace(
    translate(lower(coalesce(input_word,'')), 'أإآٱىةـ', 'اااايه'),
    '[^[:alnum:]]', '', 'g'
  );
$$;

create or replace function public.ccs_bible_index_verse_words()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  token text;
  normalized text;
  ref text;
  token_row record;
begin
  ref := (select name_ar from public.ccs_bible_books where id = new.book_id)
         || ' ' || new.chapter_number || ':' || new.verse_number;
  for token_row in
    select public.ccs_bible_normalize_word(part) as normalized,
           min(regexp_replace(part, '[[:punct:]]', '', 'g')) as display_word,
           count(*)::bigint as frequency
    from regexp_split_to_table(coalesce(new.verse_text,''), '[[:space:]]+') as parts(part)
    group by public.ccs_bible_normalize_word(part)
    having length(public.ccs_bible_normalize_word(part)) >= 2
  loop
    normalized := token_row.normalized;
    insert into public.ccs_bible_word_index
      (translation_id, normalized_word, display_word, occurrence_count, sample_references)
    values (new.translation_id, normalized, token_row.display_word, token_row.frequency, array[ref])
    on conflict (translation_id, normalized_word) do update
      set occurrence_count = public.ccs_bible_word_index.occurrence_count + excluded.occurrence_count,
          sample_references = case
            when cardinality(public.ccs_bible_word_index.sample_references) < 12
             and not (ref = any(public.ccs_bible_word_index.sample_references))
            then array_append(public.ccs_bible_word_index.sample_references, ref)
            else public.ccs_bible_word_index.sample_references end,
          updated_at = now();
  end loop;
  return new;
end;
$$;

drop trigger if exists ccs_bible_word_index_after_insert on public.ccs_bible_verses;
create trigger ccs_bible_word_index_after_insert
after insert on public.ccs_bible_verses
for each row execute function public.ccs_bible_index_verse_words();

-- Rebuild the concordance for the existing translation corpus.
truncate table public.ccs_bible_word_index restart identity;
insert into public.ccs_bible_word_index
  (translation_id, normalized_word, display_word, occurrence_count, sample_references)
select
  v.translation_id,
  public.ccs_bible_normalize_word(w.word) as normalized_word,
  min(w.word) as display_word,
  count(*) as occurrence_count,
  (array_agg(
    (b.name_ar || ' ' || v.chapter_number || ':' || v.verse_number)
    order by b.canonical_order, v.chapter_number, v.verse_number
  ))[1:12] as sample_references
from public.ccs_bible_verses v
join public.ccs_bible_books b on b.id = v.book_id
cross join lateral regexp_split_to_table(coalesce(v.verse_text,''), '[[:space:]]+') as w(word)
where length(public.ccs_bible_normalize_word(w.word)) >= 2
group by v.translation_id, public.ccs_bible_normalize_word(w.word);

commit;
