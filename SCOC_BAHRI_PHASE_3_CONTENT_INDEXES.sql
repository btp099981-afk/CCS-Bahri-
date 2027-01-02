-- SCOC Bahri Phase 3: keep published story and sermon feeds fast as content grows.
create index if not exists ccs_bible_stories_published_created_idx
on public.ccs_bible_stories(created_at desc)
where is_published = true;

create index if not exists ccs_sermons_published_date_idx
on public.ccs_sermons(published_at desc)
where status = 'published';
