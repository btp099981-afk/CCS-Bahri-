import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: cors });
  }

  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) {
    return Response.json({ error: "Sign in before requesting account deletion." }, { status: 401, headers: cors });
  }

  const token = authorization.slice(7);
  const { data: authData, error: authError } = await admin.auth.getUser(token);
  const user = authData?.user;
  if (authError || !user) {
    return Response.json({ error: "Your session is invalid or expired. Sign in again." }, { status: 401, headers: cors });
  }

  const { data: profile, error: profileError } = await admin
    .from("ccs_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    return Response.json({ error: "Could not verify the account role." }, { status: 500, headers: cors });
  }

  if (profile?.role === "admin") {
    return Response.json({
      error: "The church owner account cannot be deleted from the member screen. Contact the church owner to arrange a secure administrator handover.",
    }, { status: 403, headers: cors });
  }

  const checks = await Promise.all([
    admin.from("ccs_church_members").select("id").eq("created_by", user.id).limit(1),
    admin.from("ccs_leader_channels").select("id").eq("created_by", user.id).limit(1),
    admin.from("ccs_prayer_requests").select("id").eq("reviewed_by", user.id).limit(1),
    admin.from("ccs_prayer_moderators").select("id").eq("assigned_by", user.id).limit(1),
    admin.from("ccs_bible_explanations").select("id").eq("created_by", user.id).limit(1),
    admin.from("ccs_broadcasts").select("id").eq("created_by", user.id).limit(1),
  ]);

  if (checks.some((result) => result.error)) {
    return Response.json({ error: "Could not check account-owned church records. Please contact the church office." }, { status: 500, headers: cors });
  }

  if (checks.some((result) => (result.data || []).length > 0)) {
    return Response.json({
      error: "This account owns church administration records. A church administrator must transfer those records before the account can be deleted.",
    }, { status: 409, headers: cors });
  }

  const [prayers, messages] = await Promise.all([
    admin.from("ccs_prayer_requests").delete().eq("user_id", user.id),
    admin.from("ccs_leader_messages").delete().eq("sender_id", user.id),
  ]);

  if (prayers.error || messages.error) {
    return Response.json({ error: "Could not remove account-linked requests and messages. No account deletion was completed." }, { status: 500, headers: cors });
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    return Response.json({ error: "Account deletion failed. Please contact the church office." }, { status: 500, headers: cors });
  }

  return Response.json({
    ok: true,
    message: "Account deleted. The church membership register may retain its official member record without the deleted login link.",
  }, { headers: cors });
});
