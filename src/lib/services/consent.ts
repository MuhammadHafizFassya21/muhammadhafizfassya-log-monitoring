import { createAdminClient } from "@/lib/supabase/admin";

async function sessionIdFromToken(token: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("visitor_sessions")
    .select("id")
    .eq("visitor_token", token)
    .maybeSingle();
  return (data?.id as string | undefined) ?? null;
}

// Records a consent choice (consent_records) and logs the matching activity event.
export async function recordConsent(
  visitorToken: string,
  consentType: string,
  consentStatus: "accepted" | "declined",
  noticeVersion?: string
): Promise<{ ok: true } | { ok: false; reason: "session_not_found" }> {
  const admin = createAdminClient();
  const sessionId = await sessionIdFromToken(visitorToken);
  if (!sessionId) return { ok: false, reason: "session_not_found" };

  const { error } = await admin.from("consent_records").insert({
    session_id: sessionId,
    consent_type: consentType,
    consent_status: consentStatus,
    notice_version: noticeVersion ?? null,
  });
  if (error) throw error;

  await admin.from("activity_logs").insert({
    session_id: sessionId,
    event_type: consentStatus === "accepted" ? "CONSENT_ACCEPTED" : "CONSENT_DECLINED",
    metadata: { consent_type: consentType },
  });
  return { ok: true };
}

// True only if the session's most recent GPS consent is "accepted".
// Server-side gate so GPS is never stored without explicit consent (PRD 5.4).
export async function hasGpsConsent(visitorToken: string): Promise<boolean> {
  const admin = createAdminClient();
  const sessionId = await sessionIdFromToken(visitorToken);
  if (!sessionId) return false;
  const { data } = await admin
    .from("consent_records")
    .select("consent_status")
    .eq("session_id", sessionId)
    .eq("consent_type", "gps")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.consent_status === "accepted";
}
