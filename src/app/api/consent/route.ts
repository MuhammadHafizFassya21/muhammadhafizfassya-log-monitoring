import { NextResponse, type NextRequest } from "next/server";
import { consentSchema } from "@/lib/validation/schemas";
import { CONSENT_PURPOSE_KEYS } from "@/lib/consent";
import { recordConsent } from "@/lib/services/consent";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/http";

const STATUSES = ["accepted", "declined"] as const;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!rateLimit(`consent:${ip ?? "unknown"}`, 60, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = consentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (!(CONSENT_PURPOSE_KEYS as readonly string[]).includes(parsed.data.consentType)) {
    return NextResponse.json({ error: "invalid_consent_type" }, { status: 400 });
  }
  if (!(STATUSES as readonly string[]).includes(parsed.data.consentStatus)) {
    return NextResponse.json({ error: "invalid_consent_status" }, { status: 400 });
  }

  try {
    const result = await recordConsent(
      parsed.data.visitorToken,
      parsed.data.consentType,
      parsed.data.consentStatus as "accepted" | "declined",
      parsed.data.noticeVersion
    );
    if (!result.ok) return NextResponse.json({ error: "session_not_found" }, { status: 404 });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error("[api/consent] POST failed:", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
