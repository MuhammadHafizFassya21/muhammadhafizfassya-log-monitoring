import { createAdminClient } from "@/lib/supabase/admin";
import { parseUserAgent } from "@/lib/ua";
import { lookupIp } from "@/lib/services/ipinfo";
import type { VisitorCreateInput } from "@/lib/validation/schemas";

// Creates a visitor session (service role bypasses RLS) and logs VISIT_OPENED.
// Returns the random visitor_token the client uses for later activity/location.
export async function createVisitorSession(
  input: VisitorCreateInput,
  userAgent: string,
  ip: string | null
): Promise<{ visitorToken: string }> {
  const admin = createAdminClient();
  const ua = parseUserAgent(userAgent);
  const token = crypto.randomUUID();
  const geo = await lookupIp(ip); // IP-based estimate; null if unconfigured/private/error

  const { data, error } = await admin
    .from("visitor_sessions")
    .insert({
      campaign_id: input.campaignId,
      visitor_token: token,
      user_agent: userAgent || null,
      device_type: ua.deviceType,
      browser: ua.browser,
      operating_system: ua.os,
      screen_width: input.screenWidth ?? null,
      screen_height: input.screenHeight ?? null,
      timezone: input.timezone ?? null,
      language: input.language ?? null,
      ip_address: ip,
      country: geo?.country ?? null,
      region: geo?.region ?? null,
      city: geo?.city ?? null,
      isp: geo?.isp ?? null,
    })
    .select("id, visitor_token")
    .single();
  if (error) throw error;

  await admin.from("activity_logs").insert({ session_id: data.id, event_type: "VISIT_OPENED" });
  return { visitorToken: data.visitor_token as string };
}

// Logs an activity event against a session identified by its visitor_token.
export async function logActivity(
  visitorToken: string,
  eventType: string,
  metadata?: unknown
): Promise<{ ok: true } | { ok: false; reason: "session_not_found" }> {
  const admin = createAdminClient();
  const { data: session } = await admin
    .from("visitor_sessions")
    .select("id")
    .eq("visitor_token", visitorToken)
    .maybeSingle();
  if (!session) return { ok: false, reason: "session_not_found" };

  const { error } = await admin.from("activity_logs").insert({
    session_id: session.id,
    event_type: eventType,
    metadata: (metadata as object | undefined) ?? null,
  });
  if (error) throw error;
  return { ok: true };
}
