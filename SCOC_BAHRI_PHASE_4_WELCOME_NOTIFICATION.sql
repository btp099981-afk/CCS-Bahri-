-- SCOC Bahri Phase 4: server-generated welcome inbox notification.
-- Apply after SCOC_Bahri_Messaging_Feedback.sql.
-- This creates an in-app inbox item for each newly created profile. It does not
-- send an OS push notification; external push requires a separately secured sender.

begin;

create schema if not exists private;

create or replace function private.ccs_profile_welcome_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.ccs_notifications(user_id,title,body)
  values (
    new.id,
    'Welcome to SCOC Bahri! 🎓',
    'We are glad you are here. Explore the Bible, stories, hymns and sermons, and stay connected with church updates. May God bless your journey.'
  );
  return new;
end;
$$;

revoke all on function private.ccs_profile_welcome_notification() from public, anon, authenticated;

drop trigger if exists ccs_profile_welcome_notification on public.ccs_profiles;
create trigger ccs_profile_welcome_notification
after insert on public.ccs_profiles
for each row execute function private.ccs_profile_welcome_notification();

commit;
