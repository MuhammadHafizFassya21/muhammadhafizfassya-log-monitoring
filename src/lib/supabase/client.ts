import { createBrowserClient } from "@supabase/ssr";
import { supabasePublicEnv } from "./env";

// Browser client (login form, client components).
export function createClient() {
  const { url, anonKey } = supabasePublicEnv();
  return createBrowserClient(url, anonKey);
}
