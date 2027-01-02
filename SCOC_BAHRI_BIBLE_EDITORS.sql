-- SCOC Bahri Bible editor assignment RPCs. Owner-only assignment and listing.

begin;

create or replace function public.ccs_assign_bible_editor(
  p_email text,
  p_can_translate boolean default true,
  p_can_review boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  if not public.ccs_is_admin() then
    raise exception 'غير مصرح: تعيين محرري الكتاب المقدس للمالك فقط';
  end if;
  if length(trim(coalesce(p_email,''))) < 5 or position('@' in p_email) < 2 then
    raise exception 'البريد الإلكتروني غير صالح';
  end if;
  select u.id into v_user_id
  from auth.users u
  where lower(u.email) = lower(trim(p_email))
  limit 1;
  if v_user_id is null then
    raise exception 'لا يوجد حساب مسجل بهذا البريد. يجب أن ينشئ الشخص حسابه أولاً.';
  end if;
  insert into public.ccs_bible_editor_access(user_id,can_translate,can_review,is_active,assigned_by)
  values(v_user_id,coalesce(p_can_translate,true),coalesce(p_can_review,false),true,(select auth.uid()))
  on conflict(user_id) do update set
    can_translate=excluded.can_translate,
    can_review=excluded.can_review,
    is_active=true,
    assigned_by=(select auth.uid());
  return v_user_id;
end;
$$;

create or replace function public.ccs_list_bible_editors()
returns table(
  user_id uuid,
  display_name text,
  can_translate boolean,
  can_review boolean,
  is_active boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.ccs_is_admin() then
    raise exception 'غير مصرح: قائمة المحررين للمالك فقط';
  end if;
  return query
  select a.user_id,coalesce(p.display_name,'عضو'),a.can_translate,a.can_review,a.is_active
  from public.ccs_bible_editor_access a
  left join public.ccs_profiles p on p.id=a.user_id
  order by p.display_name;
end;
$$;

create or replace function public.ccs_update_bible_editor(
  p_user_id uuid,
  p_can_translate boolean,
  p_can_review boolean,
  p_is_active boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.ccs_is_admin() then
    raise exception 'غير مصرح: تعديل صلاحيات المحررين للمالك فقط';
  end if;
  update public.ccs_bible_editor_access
  set can_translate=coalesce(p_can_translate,false),
      can_review=coalesce(p_can_review,false),
      is_active=coalesce(p_is_active,false)
  where user_id=p_user_id;
  return found;
end;
$$;

revoke all on function public.ccs_assign_bible_editor(text,boolean,boolean) from public, anon;
revoke all on function public.ccs_list_bible_editors() from public, anon;
revoke all on function public.ccs_update_bible_editor(uuid,boolean,boolean,boolean) from public, anon;
grant execute on function public.ccs_assign_bible_editor(text,boolean,boolean) to authenticated;
grant execute on function public.ccs_list_bible_editors() to authenticated;
grant execute on function public.ccs_update_bible_editor(uuid,boolean,boolean,boolean) to authenticated;

commit;
