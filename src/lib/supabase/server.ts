import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { supabasePublicEnv } from "./env";

// Server client for Server Components / Route Handlers. Cookie writes are no-ops
// in read-only Server Component context (middleware refreshes the session).
export async function createClient() {
  // cookies() first: marks the route dynamic so it isn't prerendered at build
  // (env may be unset at build time; it's read at request time instead).
  const cookieStore = await cookies();
  const { url, anonKey } = supabasePublicEnv();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component; ignore (middleware handles refresh).
        }
      },
    },
  });
}
