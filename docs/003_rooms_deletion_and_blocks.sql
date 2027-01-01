-- شغّله بعد الموافقة فقط. يجعل حذف حساب فيه غرف ممكناً (تُحذف غرفه ومنشوراته)، ويضيف الحظر.
begin;
alter table public.ccs_rooms drop constraint ccs_rooms_owner_id_fkey, add constraint ccs_rooms_owner_id_fkey foreign key(owner_id) references auth.users(id) on delete cascade;
alter table public.ccs_room_posts drop constraint ccs_room_posts_author_id_fkey, add constraint ccs_room_posts_author_id_fkey foreign key(author_id) references auth.users(id) on delete cascade;
alter table public.ccs_room_reports drop constraint ccs_room_reports_reporter_id_fkey, add constraint ccs_room_reports_reporter_id_fkey foreign key(reporter_id) references auth.users(id) on delete cascade;
create table public.ccs_user_blocks(blocker_id uuid not null default auth.uid() references auth.users(id) on delete cascade, blocked_id uuid not null references auth.users(id) on delete cascade, primary key(blocker_id,blocked_id));
alter table public.ccs_user_blocks enable row level security;
revoke all on public.ccs_user_blocks from anon; grant select,insert,delete on public.ccs_user_blocks to authenticated;
create policy own_blocks on public.ccs_user_blocks for all to authenticated using(blocker_id=auth.uid()) with check(blocker_id=auth.uid());
commit;
