import { NextResponse, type NextRequest } from "next/server";
import { locationSchema } from "@/lib/validation/schemas";
import { isValidCoordinate } from "@/lib/validation/coordinates";
import { validateCapturedAt } from "@/lib/validation/timestamp";
import { hasGpsConsent } from "@/lib/services/consent";
import { storeLocation } from "@/lib/services/location";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/http";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!rateLimit(`location:${ip ?? "unknown"}`, 20, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = locationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const { visitorToken, latitude, longitude, accuracy, capturedAt } = parsed.data;
  const coord = { latitude, longitude, accuracy };
  if (!isValidCoordinate(coord)) {
    return NextResponse.json({ error: "invalid_coordinates" }, { status: 400 });
  }
  const normalizedCapturedAt = validateCapturedAt(capturedAt);
  if (capturedAt !== undefined && normalizedCapturedAt === null) {
    return NextResponse.json({ error: "invalid_timestamp" }, { status: 400 });
  }

  // Server-side consent gate: GPS is never stored without explicit, recorded consent.
  if (!(await hasGpsConsent(visitorToken))) {
    return NextResponse.json({ error: "gps_consent_required" }, { status: 403 });
  }

  try {
    const result = await storeLocation(visitorToken, coord, normalizedCapturedAt);
    if (!result.ok) return NextResponse.json({ error: "session_not_found" }, { status: 404 });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error("[api/location] POST failed:", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
