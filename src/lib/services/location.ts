import { createAdminClient } from "@/lib/supabase/admin";
import type { Coordinate } from "@/lib/validation/coordinates";

// Stores a voluntarily shared GPS fix and logs GPS_DATA_SUBMITTED.
// Callers MUST have checked coordinate validity and GPS consent first.
export async function storeLocation(
  visitorToken: string,
  coord: Coordinate,
  capturedAt: string | null
): Promise<{ ok: true } | { ok: false; reason: "session_not_found" }> {
  const admin = createAdminClient();
  const { data: session } = await admin
    .from("visitor_sessions")
    .select("id")
    .eq("visitor_token", visitorToken)
    .maybeSingle();
  if (!session) return { ok: false, reason: "session_not_found" };

  const { error } = await admin.from("location_records").insert({
    session_id: session.id,
    latitude: coord.latitude,
    longitude: coord.longitude,
    accuracy: coord.accuracy,
    source: "browser_geolocation",
    captured_at: capturedAt,
  });
  if (error) throw error;

  await admin.from("activity_logs").insert({ session_id: session.id, event_type: "GPS_DATA_SUBMITTED" });
  return { ok: true };
}
