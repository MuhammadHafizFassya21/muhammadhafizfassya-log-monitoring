import { createClient } from "@supabase/supabase-js";
import { supabaseServiceEnv } from "./env";

// SERVER ONLY: service-role client. Bypasses RLS — use only in route handlers /
// server services for visitor writes. Never import from a client component.
export function createAdminClient() {
  const { url, serviceKey } = supabaseServiceEnv();
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
