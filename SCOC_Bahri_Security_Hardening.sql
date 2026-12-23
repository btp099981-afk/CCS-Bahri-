-- SCOC Bahri security hardening
-- Applied to the live project. Keep this reference for repeatable provisioning.

create or replace function public.ccs_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- This function is invoked only by the auth.users trigger; it is not a client RPC.
revoke all on function public.ccs_create_profile_for_new_user() from public, anon, authenticated;

-- Publishing checks are only needed for authenticated publishers and RLS policies.
revoke all on function public.ccs_can_publish(text) from anon;
grant execute on function public.ccs_can_publish(text) to authenticated;

-- ccs_current_role(), ccs_is_admin(), ccs_is_staff(), and ccs_phone_is_approved()
-- remain callable by the roles used by the existing public-read and OTP policies.
-- Their returned values are intentionally limited to the caller's own role/status
-- or a boolean approval result.
