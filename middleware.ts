import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Only /admin needs auth, so visitor pages work without Supabase configured.
export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/admin/:path*"],
};
