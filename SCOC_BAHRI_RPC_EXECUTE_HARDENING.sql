-- Restrict client-callable SECURITY DEFINER RPCs to signed-in users.
-- ccs_bible_index_verse_words is a trigger-only function and is not an RPC.
-- ccs_phone_is_approved remains public for the current pre-auth publisher OTP gate;
-- replace that gate with a rate-limited server endpoint before broad public launch.

begin;
alter function public.ccs_bible_normalize_word(text) set search_path = pg_catalog;


revoke execute on function public.ccs_auto_link_google_member() from public, anon;
grant execute on function public.ccs_auto_link_google_member() to authenticated;

revoke execute on function public.ccs_bible_index_verse_words() from public, anon, authenticated;

revoke execute on function public.ccs_can_review_prayers() from public, anon;
grant execute on function public.ccs_can_review_prayers() to authenticated;

revoke execute on function public.ccs_claim_church_membership(text, text) from public, anon;
grant execute on function public.ccs_claim_church_membership(text, text) to authenticated;

revoke execute on function public.ccs_current_role() from public, anon;
grant execute on function public.ccs_current_role() to authenticated;

revoke execute on function public.ccs_is_church_member() from public, anon;
grant execute on function public.ccs_is_church_member() to authenticated;

revoke execute on function public.ccs_is_staff() from public, anon;
grant execute on function public.ccs_is_staff() to authenticated;

revoke execute on function public.ccs_my_church_membership() from public, anon;
grant execute on function public.ccs_my_church_membership() to authenticated;

revoke execute on function public.ccs_unlock_leader_channel(uuid, text) from public, anon;
grant execute on function public.ccs_unlock_leader_channel(uuid, text) to authenticated;

commit;
