import { NextResponse, type NextRequest } from "next/server";
import { activitySchema } from "@/lib/validation/schemas";
import { isActivityEvent } from "@/lib/activity-events";
import { logActivity } from "@/lib/services/visitors";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/http";

const MAX_METADATA_BYTES = 2000;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!rateLimit(`activity:${ip ?? "unknown"}`, 60, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = activitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (!isActivityEvent(parsed.data.eventType)) {
    return NextResponse.json({ error: "invalid_event_type" }, { status: 400 });
  }
  if (parsed.data.metadata !== undefined && JSON.stringify(parsed.data.metadata).length > MAX_METADATA_BYTES) {
    return NextResponse.json({ error: "metadata_too_large" }, { status: 400 });
  }

  try {
    const result = await logActivity(parsed.data.visitorToken, parsed.data.eventType, parsed.data.metadata);
    if (!result.ok) {
      return NextResponse.json({ error: "session_not_found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error("[api/activity] POST failed:", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
