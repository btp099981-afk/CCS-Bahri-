-- SCOC Bahri: member-wide in-app announcements, inbox and app feedback.
-- Apply once in the existing Supabase SQL Editor. No service-role key is used by the client.

begin;

create table if not exists public.ccs_broadcasts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 160),
  body text not null check (length(trim(body)) between 1 and 5000),
  audience text not null default 'all'
    check (audience in ('all','member','pastor','ministry_leader','daily_leader','publisher','admin')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table if not exists public.ccs_notifications (
  id uuid primary key default gen_random_uuid(),
  broadcast_id uuid references public.ccs_broadcasts(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists ccs_notifications_user_created_idx
  on public.ccs_notifications(user_id, created_at desc);
create index if not exists ccs_notifications_unread_idx
  on public.ccs_notifications(user_id, read_at) where read_at is null;

-- Enable realtime delivery to members while their app is open.
do $$
begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname='supabase_realtime' and schemaname='public'
         and tablename='ccs_notifications'
     ) then
    alter publication supabase_realtime add table public.ccs_notifications;
  end if;
end $$;

create table if not exists public.ccs_app_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (length(comment) <= 1500),
  display_name text not null default 'عضو',
  moderation_status text not null default 'pending'
    check (moderation_status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ccs_app_feedback_status_created_idx
  on public.ccs_app_feedback(moderation_status, created_at desc);

alter table public.ccs_broadcasts enable row level security;
alter table public.ccs_notifications enable row level security;
alter table public.ccs_app_feedback enable row level security;

drop policy if exists ccs_broadcasts_admin_read on public.ccs_broadcasts;
create policy ccs_broadcasts_admin_read on public.ccs_broadcasts
for select to authenticated using (
  exists(select 1 from public.ccs_profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_active is distinct from false)
);

drop policy if exists ccs_notifications_read_own on public.ccs_notifications;
create policy ccs_notifications_read_own on public.ccs_notifications
for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists ccs_notifications_mark_own_read on public.ccs_notifications;
create policy ccs_notifications_mark_own_read on public.ccs_notifications
for update to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists ccs_feedback_read_public_approved on public.ccs_app_feedback;
create policy ccs_feedback_read_public_approved on public.ccs_app_feedback
for select to anon, authenticated using (
  moderation_status = 'approved'
  or user_id = (select auth.uid())
  or exists(select 1 from public.ccs_profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_active is distinct from false)
);
drop policy if exists ccs_feedback_insert_own on public.ccs_app_feedback;
create policy ccs_feedback_insert_own on public.ccs_app_feedback
for insert to authenticated with check (
  user_id = (select auth.uid()) and moderation_status = 'pending'
);
drop policy if exists ccs_feedback_update_own on public.ccs_app_feedback;
create policy ccs_feedback_update_own on public.ccs_app_feedback
for update to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()) and moderation_status = 'pending');
drop policy if exists ccs_feedback_admin_moderate on public.ccs_app_feedback;
create policy ccs_feedback_admin_moderate on public.ccs_app_feedback
for update to authenticated using (
  exists(select 1 from public.ccs_profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_active is distinct from false)
)
with check (
  exists(select 1 from public.ccs_profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_active is distinct from false)
);

revoke all on public.ccs_broadcasts from anon, authenticated;
revoke all on public.ccs_notifications from anon, authenticated;
revoke all on public.ccs_app_feedback from anon, authenticated;
grant select on public.ccs_broadcasts to authenticated;
grant select on public.ccs_notifications to authenticated;
grant update (read_at) on public.ccs_notifications to authenticated;
grant select on public.ccs_app_feedback to anon, authenticated;
grant insert on public.ccs_app_feedback to authenticated;
grant update (rating, comment, moderation_status) on public.ccs_app_feedback to authenticated;

create schema if not exists private;
grant usage on schema private to authenticated;

-- The privileged fan-out stays in a non-exposed schema and checks the caller's
-- database role. The public RPC below is SECURITY INVOKER only.
create or replace function private.ccs_send_broadcast_internal(
  p_title text,
  p_body text,
  p_audience text default 'all'
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_broadcast uuid;
  v_count integer;
begin
  if not exists (
    select 1 from public.ccs_profiles p
    where p.id = (select auth.uid()) and p.role = 'admin' and p.is_active is distinct from false
  ) then
    raise exception 'غير مصرح: الإرسال الجماعي للإدارة فقط';
  end if;
  if length(trim(coalesce(p_title,''))) not between 1 and 160
     or length(trim(coalesce(p_body,''))) not between 1 and 5000 then
    raise exception 'العنوان أو نص الرسالة غير صالح';
  end if;
  if coalesce(p_audience,'all') not in
     ('all','member','pastor','ministry_leader','daily_leader','publisher','admin') then
    raise exception 'الفئة المستهدفة غير صالحة';
  end if;

  insert into public.ccs_broadcasts(title,body,audience,created_by)
  values(trim(p_title),trim(p_body),coalesce(p_audience,'all'),(select auth.uid()))
  returning id into v_broadcast;

  insert into public.ccs_notifications(broadcast_id,user_id,title,body)
  select v_broadcast,u.id,trim(p_title),trim(p_body)
  from auth.users u
  join public.ccs_profiles p on p.id=u.id
  where p.is_active is distinct from false
    and (coalesce(p_audience,'all')='all' or p.role=coalesce(p_audience,'all'));

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
revoke all on function private.ccs_send_broadcast_internal(text,text,text) from public, anon;
grant execute on function private.ccs_send_broadcast_internal(text,text,text) to authenticated;

create or replace function public.ccs_send_broadcast(
  p_title text,
  p_body text,
  p_audience text default 'all'
) returns integer
language sql
security invoker
set search_path = ''
as $$
  select private.ccs_send_broadcast_internal(p_title,p_body,p_audience);
$$;
revoke all on function public.ccs_send_broadcast(text,text,text) from public, anon;
grant execute on function public.ccs_send_broadcast(text,text,text) to authenticated;

create or replace function private.ccs_list_broadcasts_internal()
returns table(
  id uuid,
  title text,
  audience text,
  created_at timestamptz,
  recipient_count bigint,
  read_count bigint
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.ccs_profiles p
    where p.id=(select auth.uid()) and p.role='admin' and p.is_active is distinct from false
  ) then
    raise exception 'غير مصرح: سجل الإرسال للإدارة فقط';
  end if;
  return query
  select b.id,b.title,b.audience,b.created_at,
         count(n.id) as recipient_count,
         count(n.id) filter(where n.read_at is not null) as read_count
  from public.ccs_broadcasts b
  left join public.ccs_notifications n on n.broadcast_id=b.id
  group by b.id,b.title,b.audience,b.created_at
  order by b.created_at desc
  limit 30;
end;
$$;
revoke all on function private.ccs_list_broadcasts_internal() from public, anon;
grant execute on function private.ccs_list_broadcasts_internal() to authenticated;

create or replace function public.ccs_list_broadcasts()
returns table(
  id uuid,
  title text,
  audience text,
  created_at timestamptz,
  recipient_count bigint,
  read_count bigint
)
language sql security invoker set search_path = ''
as $$ select * from private.ccs_list_broadcasts_internal(); $$;
revoke all on function public.ccs_list_broadcasts() from public, anon;
grant execute on function public.ccs_list_broadcasts() to authenticated;

create or replace function private.ccs_feedback_set_display_name()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  new.display_name := coalesce(
    (select nullif(trim(p.display_name),'') from public.ccs_profiles p where p.id=(select auth.uid())),
    'عضو'
  );
  return new;
end;
$$;
revoke all on function private.ccs_feedback_set_display_name() from public, anon, authenticated;

drop trigger if exists ccs_app_feedback_set_display_name on public.ccs_app_feedback;
create trigger ccs_app_feedback_set_display_name
before insert on public.ccs_app_feedback
for each row execute function private.ccs_feedback_set_display_name();

create or replace function public.ccs_feedback_touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists ccs_app_feedback_touch_updated_at on public.ccs_app_feedback;
create trigger ccs_app_feedback_touch_updated_at
before update on public.ccs_app_feedback
for each row execute function public.ccs_feedback_touch_updated_at();

commit;

-- Important: this creates a durable in-app inbox and audited broadcast fan-out.
-- OS push delivery (FCM) requires a separately configured server-side sender and credentials.
-- It must never be sent directly from the public browser using a server secret.
