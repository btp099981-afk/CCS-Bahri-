-- Verify Google identity from Supabase auth.identities rather than assuming a custom JWT email_verified claim.
create or replace function public.ccs_auto_link_google_member()
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text;
  v_rows integer := 0;
begin
  if auth.uid() is null then return false; end if;
  select lower(trim(u.email)) into v_email
    from auth.users u
   where u.id = auth.uid()
     and exists (
       select 1 from auth.identities i
        where i.user_id = u.id
          and i.provider = 'google'
          and lower(coalesce(i.identity_data->>'email','')) = lower(u.email)
          and coalesce((i.identity_data->>'email_verified')::boolean,false)
     );
  if coalesce(v_email,'') = '' then return false; end if;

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
  v_google_verified boolean := false;
begin
  if auth.uid() is null
     or length(trim(coalesce(p_membership_number,''))) < 2
     or length(trim(coalesce(p_claim_code,''))) < 8 then
    return false;
  end if;

  select exists (
    select 1 from auth.identities i
    join auth.users u on u.id = i.user_id
    where i.user_id = auth.uid()
      and i.provider = 'google'
      and lower(coalesce(i.identity_data->>'email','')) = lower(u.email)
      and coalesce((i.identity_data->>'email_verified')::boolean,false)
  ) into v_google_verified;
  if not v_google_verified then return false; end if;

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
grant execute on function public.ccs_auto_link_google_member() to authenticated;
grant execute on function public.ccs_claim_church_membership(text,text) to authenticated;
