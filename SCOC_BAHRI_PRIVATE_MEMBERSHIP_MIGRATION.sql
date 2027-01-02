-- SCOC Bahri private membership identity, Google sign-in and member-only content.
-- Apply after enabling Google OAuth in Supabase Auth settings.
begin;

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.ccs_church_members (
  id uuid primary key default gen_random_uuid(),
  member_number text not null unique,
  full_name text not null,
  google_email text,
  linked_user_id uuid unique references auth.users(id) on delete set null,
  status text not null default 'active' check (status in ('active','inactive')),
  claim_code_hash text,
  claim_expires_at timestamptz,
  claim_attempts integer not null default 0,
  claim_locked_until timestamptz,
  linked_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ccs_church_members_number_nonblank check (length(trim(member_number)) between 2 and 40),
  constraint ccs_church_members_name_nonblank check (length(trim(full_name)) between 2 and 160)
);
create unique index if not exists ccs_church_members_google_email_uq
  on public.ccs_church_members (lower(google_email))
  where google_email is not null and trim(google_email) <> '';
create index if not exists ccs_church_members_status_idx
  on public.ccs_church_members(status);

alter table public.ccs_church_members enable row level security;
drop policy if exists ccs_church_members_admin_all on public.ccs_church_members;
create policy ccs_church_members_admin_all
  on public.ccs_church_members for all to authenticated
  using (public.ccs_is_admin())
  with check (public.ccs_is_admin());
drop policy if exists ccs_church_members_self_read on public.ccs_church_members;
create policy ccs_church_members_self_read
  on public.ccs_church_members for select to authenticated
  using (linked_user_id = auth.uid());
grant select, insert, update, delete on public.ccs_church_members to authenticated;
revoke all on public.ccs_church_members from anon, public;

create or replace function public.ccs_is_church_member()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from public.ccs_church_members m
    where m.linked_user_id = auth.uid() and m.status = 'active'
  );
$$;
grant execute on function public.ccs_is_church_member() to authenticated;

create or replace function public.ccs_auto_link_google_member()
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text := lower(trim(coalesce(auth.jwt()->>'email','')));
  v_provider text := coalesce(auth.jwt()->'app_metadata'->>'provider','');
  v_verified boolean := coalesce((auth.jwt()->>'email_verified')::boolean,false);
  v_rows integer := 0;
begin
  if auth.uid() is null or v_provider <> 'google' or not v_verified or v_email = '' then
    return false;
  end if;
  update public.ccs_church_members
     set linked_user_id = auth.uid(), linked_at = coalesce(linked_at,now()),
         claim_code_hash = null, claim_expires_at = null,
         claim_attempts = 0, claim_locked_until = null, updated_at = now()
   where lower(google_email) = v_email
     and status = 'active'
     and (linked_user_id is null or linked_user_id = auth.uid());
  get diagnostics v_rows = row_count;
  return v_rows = 1;
end;
$$;
grant execute on function public.ccs_auto_link_google_member() to authenticated;

create or replace function public.ccs_claim_church_membership(
  p_membership_number text,
  p_claim_code text
)
returns boolean
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  v_member public.ccs_church_members%rowtype;
  v_hash text;
begin
  if auth.uid() is null
     or coalesce(auth.jwt()->'app_metadata'->>'provider','') <> 'google'
     or coalesce((auth.jwt()->>'email_verified')::boolean,false) is not true
     or length(trim(coalesce(p_membership_number,''))) < 2
     or length(trim(coalesce(p_claim_code,''))) < 8 then
    return false;
  end if;

  select * into v_member
    from public.ccs_church_members
   where lower(member_number) = lower(trim(p_membership_number))
   for update;

  if not found or v_member.status <> 'active'
     or (v_member.linked_user_id is not null and v_member.linked_user_id <> auth.uid())
     or v_member.claim_code_hash is null
     or v_member.claim_expires_at is null
     or v_member.claim_expires_at <= now()
     or (v_member.claim_locked_until is not null and v_member.claim_locked_until > now()) then
    return false;
  end if;

  v_hash := encode(extensions.digest(trim(p_claim_code), 'sha256'),'hex');
  if v_hash <> v_member.claim_code_hash then
    update public.ccs_church_members
       set claim_attempts = claim_attempts + 1,
           claim_locked_until = case when claim_attempts + 1 >= 5 then now() + interval '30 minutes' else claim_locked_until end,
           updated_at = now()
     where id = v_member.id;
    return false;
  end if;

  update public.ccs_church_members
     set linked_user_id = auth.uid(), linked_at = now(),
         claim_code_hash = null, claim_expires_at = null,
         claim_attempts = 0, claim_locked_until = null, updated_at = now()
   where id = v_member.id;
  return true;
end;
$$;
grant execute on function public.ccs_claim_church_membership(text,text) to authenticated;

create or replace function public.ccs_my_church_membership()
returns jsonb
language sql
stable
security definer
set search_path = public, auth
as $$
  select coalesce((
    select jsonb_build_object(
      'member_number',m.member_number,
      'full_name',m.full_name,
      'status',m.status,
      'linked_at',m.linked_at
    )
    from public.ccs_church_members m
    where m.linked_user_id = auth.uid() and m.status = 'active'
    limit 1
  ), '{}'::jsonb);
$$;
grant execute on function public.ccs_my_church_membership() to authenticated;

-- Remove anonymous read access from the church's private content.
do $$
declare
  v_table text;
  v_policy record;
  v_tables text[] := array[
    'ccs_activities','ccs_announcements','ccs_bible_books','ccs_bible_chapter_audio',
    'ccs_bible_chapters','ccs_bible_dictionary','ccs_bible_explanations',
    'ccs_bible_stories','ccs_bible_translations','ccs_bible_verses',
    'ccs_bible_wisdom','ccs_bible_word_index','ccs_bulletins','ccs_content',
    'ccs_events','ccs_guides','ccs_hymns','ccs_knowledge_posts','ccs_library_items',
    'ccs_memory_challenges','ccs_ministry_opportunities','ccs_sermons',
    'ccs_support_campaigns','ccs_support_opportunities'
  ];
begin
  for v_policy in
    select tablename, policyname
      from pg_policies
     where schemaname='public' and tablename = any(v_tables) and cmd='SELECT'
  loop
    execute format('drop policy %I on public.%I', v_policy.policyname, v_policy.tablename);
  end loop;

  foreach v_table in array v_tables loop
    execute format(
      'create policy ccs_private_member_read on public.%I for select to authenticated using (public.ccs_is_church_member() or public.ccs_is_admin())',
      v_table
    );
    execute format('revoke select on table public.%I from anon, public', v_table);
    execute format('grant select on table public.%I to authenticated', v_table);
  end loop;
end;
$$;

commit;
