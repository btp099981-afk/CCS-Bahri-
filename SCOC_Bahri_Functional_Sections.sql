-- SCOC Bahri functional public engagement sections
-- Applied to project nlppdubxifkoniucbdkw through Supabase migration.
begin;

create or replace function public.ccs_create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.ccs_profiles (id, display_name, role)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(split_part(coalesce(new.email, new.phone, 'عضو جديد'), '@', 1), '')
    ),
    'member'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists ccs_create_profile_after_signup on auth.users;
create trigger ccs_create_profile_after_signup
after insert on auth.users
for each row execute function public.ccs_create_profile_for_new_user();

alter table public.ccs_ministry_signups
  alter column user_id drop not null;
alter table public.ccs_ministry_signups
  add column if not exists requester_name text not null default '',
  add column if not exists contact_info text not null default '';

drop policy if exists ccs_signups_insert on public.ccs_ministry_signups;
drop policy if exists ccs_signups_public_insert on public.ccs_ministry_signups;
create policy ccs_signups_public_insert
on public.ccs_ministry_signups
for insert to anon, authenticated
with check (user_id is null or user_id = (select auth.uid()));

grant insert on public.ccs_ministry_signups to anon, authenticated;
grant select, update on public.ccs_ministry_signups to authenticated;

-- Backfill a default member profile for any existing Auth account missing one.
insert into public.ccs_profiles (id, display_name, role)
select u.id,
       coalesce(nullif(u.raw_user_meta_data ->> 'display_name',''),
                nullif(u.raw_user_meta_data ->> 'full_name',''),
                nullif(split_part(coalesce(u.email,u.phone,'عضو جديد'),'@',1),''),
                'عضو جديد'),
       'member'
from auth.users u
where not exists (select 1 from public.ccs_profiles p where p.id=u.id)
on conflict (id) do nothing;

grant insert on public.ccs_prayer_requests to anon, authenticated;

create index if not exists ccs_ministry_signups_opportunity_created_idx
  on public.ccs_ministry_signups (opportunity_id, created_at desc);
create index if not exists ccs_prayer_requests_created_idx
  on public.ccs_prayer_requests (created_at desc);

commit;
