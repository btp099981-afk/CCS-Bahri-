-- SCOC Bahri: member-only church events and activities.
begin;

create or replace function private.ccs_is_verified_member()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.ccs_member_registry m
    join public.ccs_profiles p on p.id=m.user_id
    where m.user_id=(select auth.uid()) and m.is_active=true and p.is_active=true
  );
$$;
revoke all on function private.ccs_is_verified_member() from public, anon;
grant execute on function private.ccs_is_verified_member() to authenticated;

create or replace function public.ccs_is_member_verified()
returns boolean language sql stable security invoker set search_path = ''
as $ select private.ccs_is_verified_member(); $;
revoke all on function public.ccs_is_member_verified() from public, anon;
grant execute on function public.ccs_is_member_verified() to authenticated;

-- Community reading remains public for published posts, but participation is
-- limited to phone-verified church members (or administrators).
alter table public.ccs_community_posts
  add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.ccs_community_comments
  add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.ccs_community_reactions
  add column if not exists user_id uuid references auth.users(id) on delete set null;

drop policy if exists ccs_community_posts_public_submit on public.ccs_community_posts;
create policy ccs_community_posts_member_submit on public.ccs_community_posts
for insert to authenticated
with check (
  user_id=(select auth.uid())
  and private.ccs_is_verified_member()
  and status='pending'
  and length(trim(author_name)) between 2 and 100
  and length(trim(post_text)) between 3 and 5000
);
drop policy if exists ccs_community_comments_public_submit on public.ccs_community_comments;
create policy ccs_community_comments_member_submit on public.ccs_community_comments
for insert to authenticated
with check (
  user_id=(select auth.uid())
  and private.ccs_is_verified_member()
  and status='pending'
  and length(trim(author_name)) between 2 and 100
  and length(trim(comment_text)) between 1 and 2000
);
drop policy if exists ccs_community_reactions_public_insert on public.ccs_community_reactions;
create policy ccs_community_reactions_member_insert on public.ccs_community_reactions
for insert to authenticated
with check (
  user_id=(select auth.uid())
  and private.ccs_is_verified_member()
  and length(visitor_key) between 16 and 80
);
revoke insert on public.ccs_community_posts, public.ccs_community_comments, public.ccs_community_reactions from anon;
grant insert on public.ccs_community_posts, public.ccs_community_comments, public.ccs_community_reactions to authenticated;
create unique index if not exists ccs_community_reactions_one_per_member_idx
  on public.ccs_community_reactions(post_id,user_id) where user_id is not null;

alter table public.ccs_events
  add column if not exists audience text not null default 'all';
alter table public.ccs_events
  drop constraint if exists ccs_events_audience_check;
alter table public.ccs_events
  add constraint ccs_events_audience_check
  check (audience in ('all','members'));

drop policy if exists "public read published events" on public.ccs_events;
create policy ccs_events_public_read on public.ccs_events
for select to anon
using ((is_published=true and audience='all') or ccs_is_staff());
create policy ccs_events_member_read on public.ccs_events
for select to authenticated
using (
  ccs_is_staff()
  or (is_published=true and audience='all')
  or (is_published=true and audience='members' and private.ccs_is_verified_member())
);

alter table public.ccs_activities
  add column if not exists audience text not null default 'all';
alter table public.ccs_activities
  drop constraint if exists ccs_activities_audience_check;
alter table public.ccs_activities
  add constraint ccs_activities_audience_check
  check (audience in ('all','members'));

drop policy if exists ccs_activities_read on public.ccs_activities;
create policy ccs_activities_public_read on public.ccs_activities
for select to anon
using ((status='published' and audience='all') or ccs_is_admin());
create policy ccs_activities_member_read on public.ccs_activities
for select to authenticated
using (
  ccs_is_admin()
  or (status='published' and audience='all')
  or (status='published' and audience='members' and private.ccs_is_verified_member())
);

commit;
