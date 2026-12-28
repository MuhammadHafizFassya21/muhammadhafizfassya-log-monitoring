import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Returns the signed-in user only if they have an admin role; otherwise null.
// Used by admin API routes (route handlers don't inherit the (protected) layout guard).
export async function getAdminUser(): Promise<User | null> {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from("admin_profiles").select("role").eq("id", user.id).maybeSingle();
  const role = (data as { role?: string } | null)?.role;
  return role === "admin" || role === "owner" ? user : null;
}
