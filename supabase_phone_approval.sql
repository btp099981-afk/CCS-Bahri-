-- CCS Bahri: safe phone approval check for publisher SMS login
-- Run once in Supabase SQL Editor after supabase_access_control.sql.
-- This returns only true/false; it never exposes the publisher list.

create or replace function public.ccs_phone_is_approved(p_phone text)
returns boolean
language sql
stable
security definer
set search_path = public
as $function$
  select exists (
    select 1
    from public.ccs_publisher_access a
    where a.phone_e164 = p_phone
      and a.is_active = true
  );
$function$;

revoke all on function public.ccs_phone_is_approved(text) from public;
grant execute on function public.ccs_phone_is_approved(text) to anon, authenticated;
