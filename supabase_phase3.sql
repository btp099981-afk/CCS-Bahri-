-- CCS Bahri Phase 3: shared church platform
-- Run once in Supabase SQL Editor. Never place service_role keys in the website.

create or replace function public.ccs_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.ccs_profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

create or replace function public.ccs_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.ccs_activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  venue text not null default '',
  category text not null default 'church',
  image_url text,
  registration_url text,
  status text not null default 'published' check (status in ('draft','published','cancelled')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ccs_bible_books (
  id smallint primary key,
  name_ar text not null,
  name_en text not null,
  testament text not null check (testament in ('old','new')),
  chapter_count smallint not null check (chapter_count > 0),
  canonical_order smallint not null unique,
  canon text not null default 'protestant_66',
  unique(name_ar), unique(name_en)
);

create table if not exists public.ccs_bible_chapters (
  book_id smallint not null references public.ccs_bible_books(id) on delete cascade,
  chapter_number smallint not null check (chapter_number > 0),
  verse_count smallint check (verse_count > 0),
  primary key(book_id, chapter_number)
);

create table if not exists public.ccs_bible_translations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name_ar text not null,
  name_en text not null,
  language_code text not null default 'ar',
  copyright_notice text,
  source_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.ccs_bible_verses (
  translation_id uuid not null references public.ccs_bible_translations(id) on delete cascade,
  book_id smallint not null,
  chapter_number smallint not null,
  verse_number smallint not null check (verse_number > 0),
  verse_text text not null,
  primary key(translation_id, book_id, chapter_number, verse_number),
  foreign key(book_id, chapter_number)
    references public.ccs_bible_chapters(book_id, chapter_number) on delete cascade
);

create table if not exists public.ccs_saved_verses (
  user_id uuid not null references auth.users(id) on delete cascade,
  translation_id uuid not null references public.ccs_bible_translations(id) on delete cascade,
  book_id smallint not null,
  chapter_number smallint not null,
  verse_number smallint not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  primary key(user_id, translation_id, book_id, chapter_number, verse_number),
  foreign key(translation_id, book_id, chapter_number, verse_number)
    references public.ccs_bible_verses(translation_id, book_id, chapter_number, verse_number) on delete cascade
);

create table if not exists public.ccs_memory_challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  verse_reference text not null,
  verse_text text not null,
  difficulty text not null default 'easy' check (difficulty in ('easy','medium','hard')),
  mode text not null default 'missing_words' check (mode in ('missing_words','word_order','reference_quiz','multiple_choice')),
  options jsonb not null default '[]'::jsonb,
  answer_data jsonb not null default '{}'::jsonb,
  points integer not null default 10 check (points > 0),
  status text not null default 'published' check (status in ('draft','published')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.ccs_memory_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id uuid not null references public.ccs_memory_challenges(id) on delete cascade,
  is_correct boolean not null,
  points_earned integer not null default 0,
  answered_at timestamptz not null default now()
);

create table if not exists public.ccs_hymns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  lyrics text,
  author_name text,
  category text not null default 'worship',
  audio_url text,
  video_url text,
  source_note text,
  status text not null default 'published' check (status in ('draft','published')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ccs_guides (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null default '',
  body text not null default '',
  category text not null default 'spiritual',
  audience text not null default 'all',
  attachment_url text,
  status text not null default 'published' check (status in ('draft','published')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ccs_knowledge_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null default '',
  body text not null,
  category text not null default 'general' check (category in ('medical','health_awareness','education','career','family','general')),
  author_label text not null default 'CCS Bahri',
  source_note text,
  disclaimer text,
  status text not null default 'published' check (status in ('draft','published')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ccs_ministry_opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  required_skills text[] not null default '{}',
  contact_method text,
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.ccs_ministry_signups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.ccs_ministry_opportunities(id) on delete cascade,
  message text not null default '',
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  unique(user_id, opportunity_id)
);

create table if not exists public.ccs_prayer_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null default 'بدون اسم',
  request_text text not null,
  is_private boolean not null default true,
  status text not null default 'new' check (status in ('new','being_prayed_for','closed')),
  created_at timestamptz not null default now()
);

create index if not exists ccs_activities_date_idx on public.ccs_activities(starts_at);
create index if not exists ccs_knowledge_category_idx on public.ccs_knowledge_posts(category, status);
create index if not exists ccs_memory_scores_user_idx on public.ccs_memory_scores(user_id, answered_at desc);
create index if not exists ccs_verses_reference_idx on public.ccs_bible_verses(book_id, chapter_number, verse_number);

-- The Protestant 66-book canon: 39 Old Testament + 27 New Testament.
insert into public.ccs_bible_books(id,name_ar,name_en,testament,chapter_count,canonical_order) values
(1,'التكوين','Genesis','old',50,1),(2,'الخروج','Exodus','old',40,2),
(3,'اللاويين','Leviticus','old',27,3),(4,'العدد','Numbers','old',36,4),
(5,'التثنية','Deuteronomy','old',34,5),(6,'يشوع','Joshua','old',24,6),
(7,'القضاة','Judges','old',21,7),(8,'راعوث','Ruth','old',4,8),
(9,'صموئيل الأول','1 Samuel','old',31,9),(10,'صموئيل الثاني','2 Samuel','old',24,10),
(11,'الملوك الأول','1 Kings','old',22,11),(12,'الملوك الثاني','2 Kings','old',25,12),
(13,'أخبار الأيام الأول','1 Chronicles','old',29,13),(14,'أخبار الأيام الثاني','2 Chronicles','old',36,14),
(15,'عزرا','Ezra','old',10,15),(16,'نحميا','Nehemiah','old',13,16),
(17,'أستير','Esther','old',10,17),(18,'أيوب','Job','old',42,18),
(19,'المزامير','Psalms','old',150,19),(20,'الأمثال','Proverbs','old',31,20),
(21,'الجامعة','Ecclesiastes','old',12,21),(22,'نشيد الأنشاد','Song of Solomon','old',8,22),
(23,'إشعياء','Isaiah','old',66,23),(24,'إرميا','Jeremiah','old',52,24),
(25,'مراثي إرميا','Lamentations','old',5,25),(26,'حزقيال','Ezekiel','old',48,26),
(27,'دانيال','Daniel','old',12,27),(28,'هوشع','Hosea','old',14,28),
(29,'يوئيل','Joel','old',3,29),(30,'عاموس','Amos','old',9,30),
(31,'عوبديا','Obadiah','old',1,31),(32,'يونان','Jonah','old',4,32),
(33,'ميخا','Micah','old',7,33),(34,'ناحوم','Nahum','old',3,34),
(35,'حبقوق','Habakkuk','old',3,35),(36,'صفنيا','Zephaniah','old',3,36),
(37,'حجي','Haggai','old',2,37),(38,'زكريا','Zechariah','old',14,38),
(39,'ملاخي','Malachi','old',4,39),
(40,'متى','Matthew','new',28,40),(41,'مرقس','Mark','new',16,41),
(42,'لوقا','Luke','new',24,42),(43,'يوحنا','John','new',21,43),
(44,'أعمال الرسل','Acts','new',28,44),(45,'رومية','Romans','new',16,45),
(46,'كورنثوس الأولى','1 Corinthians','new',16,46),(47,'كورنثوس الثانية','2 Corinthians','new',13,47),
(48,'غلاطية','Galatians','new',6,48),(49,'أفسس','Ephesians','new',6,49),
(50,'فيلبي','Philippians','new',4,50),(51,'كولوسي','Colossians','new',4,51),
(52,'تسالونيكي الأولى','1 Thessalonians','new',5,52),(53,'تسالونيكي الثانية','2 Thessalonians','new',3,53),
(54,'تيموثاوس الأولى','1 Timothy','new',6,54),(55,'تيموثاوس الثانية','2 Timothy','new',4,55),
(56,'تيطس','Titus','new',3,56),(57,'فليمون','Philemon','new',1,57),
(58,'العبرانيين','Hebrews','new',13,58),(59,'يعقوب','James','new',5,59),
(60,'بطرس الأولى','1 Peter','new',5,60),(61,'بطرس الثانية','2 Peter','new',3,61),
(62,'يوحنا الأولى','1 John','new',5,62),(63,'يوحنا الثانية','2 John','new',1,63),
(64,'يوحنا الثالثة','3 John','new',1,64),(65,'يهوذا','Jude','new',1,65),
(66,'الرؤيا','Revelation','new',22,66)
on conflict(id) do update set name_ar=excluded.name_ar,name_en=excluded.name_en,
testament=excluded.testament,chapter_count=excluded.chapter_count,canonical_order=excluded.canonical_order;

insert into public.ccs_bible_chapters(book_id,chapter_number)
select b.id, gs.chapter_number from public.ccs_bible_books b
cross join lateral generate_series(1,b.chapter_count) as gs(chapter_number)
on conflict(book_id,chapter_number) do nothing;

-- RLS
alter table public.ccs_activities enable row level security;
alter table public.ccs_bible_books enable row level security;
alter table public.ccs_bible_chapters enable row level security;
alter table public.ccs_bible_translations enable row level security;
alter table public.ccs_bible_verses enable row level security;
alter table public.ccs_saved_verses enable row level security;
alter table public.ccs_memory_challenges enable row level security;
alter table public.ccs_memory_scores enable row level security;
alter table public.ccs_hymns enable row level security;
alter table public.ccs_guides enable row level security;
alter table public.ccs_knowledge_posts enable row level security;
alter table public.ccs_ministry_opportunities enable row level security;
alter table public.ccs_ministry_signups enable row level security;
alter table public.ccs_prayer_requests enable row level security;

drop policy if exists ccs_activities_read on public.ccs_activities;
create policy ccs_activities_read on public.ccs_activities for select using (status='published' or public.ccs_is_admin());
drop policy if exists ccs_activities_admin on public.ccs_activities;
create policy ccs_activities_admin on public.ccs_activities for all using (public.ccs_is_admin()) with check (public.ccs_is_admin());

drop policy if exists ccs_bible_books_read on public.ccs_bible_books;
create policy ccs_bible_books_read on public.ccs_bible_books for select using (true);
drop policy if exists ccs_bible_chapters_read on public.ccs_bible_chapters;
create policy ccs_bible_chapters_read on public.ccs_bible_chapters for select using (true);
drop policy if exists ccs_translations_read on public.ccs_bible_translations;
create policy ccs_translations_read on public.ccs_bible_translations for select using (is_active or public.ccs_is_admin());
drop policy if exists ccs_translations_admin on public.ccs_bible_translations;
create policy ccs_translations_admin on public.ccs_bible_translations for all using (public.ccs_is_admin()) with check (public.ccs_is_admin());
drop policy if exists ccs_verses_read on public.ccs_bible_verses;
create policy ccs_verses_read on public.ccs_bible_verses for select using (true);
drop policy if exists ccs_verses_admin on public.ccs_bible_verses;
create policy ccs_verses_admin on public.ccs_bible_verses for all using (public.ccs_is_admin()) with check (public.ccs_is_admin());

drop policy if exists ccs_saved_verses_owner on public.ccs_saved_verses;
create policy ccs_saved_verses_owner on public.ccs_saved_verses for all using (user_id=auth.uid()) with check (user_id=auth.uid());

drop policy if exists ccs_challenges_read on public.ccs_memory_challenges;
create policy ccs_challenges_read on public.ccs_memory_challenges for select using (status='published' or public.ccs_is_admin());
drop policy if exists ccs_challenges_admin on public.ccs_memory_challenges;
create policy ccs_challenges_admin on public.ccs_memory_challenges for all using (public.ccs_is_admin()) with check (public.ccs_is_admin());
drop policy if exists ccs_scores_owner on public.ccs_memory_scores;
create policy ccs_scores_owner on public.ccs_memory_scores for select using (user_id=auth.uid() or public.ccs_is_admin());
drop policy if exists ccs_scores_insert on public.ccs_memory_scores;
create policy ccs_scores_insert on public.ccs_memory_scores for insert with check (user_id=auth.uid());

drop policy if exists ccs_hymns_read on public.ccs_hymns;
create policy ccs_hymns_read on public.ccs_hymns for select using (status='published' or public.ccs_is_admin());
drop policy if exists ccs_hymns_admin on public.ccs_hymns;
create policy ccs_hymns_admin on public.ccs_hymns for all using (public.ccs_is_admin()) with check (public.ccs_is_admin());

drop policy if exists ccs_guides_read on public.ccs_guides;
create policy ccs_guides_read on public.ccs_guides for select using (status='published' or public.ccs_is_admin());
drop policy if exists ccs_guides_admin on public.ccs_guides;
create policy ccs_guides_admin on public.ccs_guides for all using (public.ccs_is_admin()) with check (public.ccs_is_admin());

drop policy if exists ccs_knowledge_read on public.ccs_knowledge_posts;
create policy ccs_knowledge_read on public.ccs_knowledge_posts for select using (status='published' or public.ccs_is_admin());
drop policy if exists ccs_knowledge_admin on public.ccs_knowledge_posts;
create policy ccs_knowledge_admin on public.ccs_knowledge_posts for all using (public.ccs_is_admin()) with check (public.ccs_is_admin());

drop policy if exists ccs_opportunities_read on public.ccs_ministry_opportunities;
create policy ccs_opportunities_read on public.ccs_ministry_opportunities for select using (status='open' or public.ccs_is_admin());
drop policy if exists ccs_opportunities_admin on public.ccs_ministry_opportunities;
create policy ccs_opportunities_admin on public.ccs_ministry_opportunities for all using (public.ccs_is_admin()) with check (public.ccs_is_admin());
drop policy if exists ccs_signups_owner on public.ccs_ministry_signups;
create policy ccs_signups_owner on public.ccs_ministry_signups for select using (user_id=auth.uid() or public.ccs_is_admin());
drop policy if exists ccs_signups_insert on public.ccs_ministry_signups;
create policy ccs_signups_insert on public.ccs_ministry_signups for insert with check (user_id=auth.uid());
drop policy if exists ccs_signups_admin_update on public.ccs_ministry_signups;
create policy ccs_signups_admin_update on public.ccs_ministry_signups for update using (public.ccs_is_admin()) with check (public.ccs_is_admin());

-- Prayer requests are deliberately private: only the submitting account and authorized admins can read them.
drop policy if exists ccs_prayers_owner_insert on public.ccs_prayer_requests;
create policy ccs_prayers_owner_insert on public.ccs_prayer_requests for insert with check (user_id is null or user_id=auth.uid());
drop policy if exists ccs_prayers_private_read on public.ccs_prayer_requests;
create policy ccs_prayers_private_read on public.ccs_prayer_requests for select using ((user_id is not null and user_id=auth.uid()) or public.ccs_is_admin());
drop policy if exists ccs_prayers_admin_update on public.ccs_prayer_requests;
create policy ccs_prayers_admin_update on public.ccs_prayer_requests for update using (public.ccs_is_admin()) with check (public.ccs_is_admin());

-- Updated-at triggers
drop trigger if exists ccs_activities_touch on public.ccs_activities;
create trigger ccs_activities_touch before update on public.ccs_activities for each row execute function public.ccs_touch_updated_at();
drop trigger if exists ccs_hymns_touch on public.ccs_hymns;
create trigger ccs_hymns_touch before update on public.ccs_hymns for each row execute function public.ccs_touch_updated_at();
drop trigger if exists ccs_guides_touch on public.ccs_guides;
create trigger ccs_guides_touch before update on public.ccs_guides for each row execute function public.ccs_touch_updated_at();
drop trigger if exists ccs_knowledge_touch on public.ccs_knowledge_posts;
create trigger ccs_knowledge_touch before update on public.ccs_knowledge_posts for each row execute function public.ccs_touch_updated_at();

grant select on public.ccs_bible_books, public.ccs_bible_chapters, public.ccs_bible_translations, public.ccs_bible_verses, public.ccs_activities, public.ccs_memory_challenges, public.ccs_hymns, public.ccs_guides, public.ccs_knowledge_posts, public.ccs_ministry_opportunities to anon, authenticated;
grant select, insert, update, delete on public.ccs_activities, public.ccs_bible_translations, public.ccs_bible_verses, public.ccs_memory_challenges, public.ccs_hymns, public.ccs_guides, public.ccs_knowledge_posts, public.ccs_ministry_opportunities to authenticated;
grant select, insert, update, delete on public.ccs_saved_verses, public.ccs_memory_scores, public.ccs_ministry_signups, public.ccs_prayer_requests to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Canonical catalog only at this stage. Chapter verse-counts and Bible text are loaded
-- only after choosing a verifiable source/translation and confirming its distribution rights.


-- Sermons and digital library items
create table if not exists public.ccs_sermons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'عظات',
  description text not null default '',
  media_url text,
  published_at timestamptz not null default now(),
  status text not null default 'published' check(status in ('draft','published')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.ccs_library_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  item_type text not null default 'PDF',
  description text not null default '',
  file_url text not null,
  status text not null default 'published' check(status in ('draft','published')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.ccs_sermons enable row level security;
alter table public.ccs_library_items enable row level security;
drop policy if exists ccs_sermons_read on public.ccs_sermons;
create policy ccs_sermons_read on public.ccs_sermons for select using(status='published' or public.ccs_is_admin());
drop policy if exists ccs_sermons_admin on public.ccs_sermons;
create policy ccs_sermons_admin on public.ccs_sermons for all using(public.ccs_is_admin()) with check(public.ccs_is_admin());
drop policy if exists ccs_library_read on public.ccs_library_items;
create policy ccs_library_read on public.ccs_library_items for select using(status='published' or public.ccs_is_admin());
drop policy if exists ccs_library_admin on public.ccs_library_items;
create policy ccs_library_admin on public.ccs_library_items for all using(public.ccs_is_admin()) with check(public.ccs_is_admin());
grant select on public.ccs_sermons, public.ccs_library_items to anon, authenticated;
grant select,insert,update,delete on public.ccs_sermons, public.ccs_library_items to authenticated;
