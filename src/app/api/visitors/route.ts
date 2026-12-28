import { NextResponse, type NextRequest } from "next/server";
import { visitorCreateSchema } from "@/lib/validation/schemas";
import { getActiveCampaign } from "@/lib/services/campaigns";
import { createVisitorSession } from "@/lib/services/visitors";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/http";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!rateLimit(`visitors:${ip ?? "unknown"}`, 10, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = visitorCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const campaign = await getActiveCampaign(parsed.data.campaignId);
  if (!campaign) {
    return NextResponse.json({ error: "campaign_not_found" }, { status: 404 });
  }

  try {
    const ua = req.headers.get("user-agent") ?? "";
    const { visitorToken } = await createVisitorSession(parsed.data, ua, ip);
    return NextResponse.json({ visitorToken }, { status: 201 });
  } catch (e) {
    console.error("[api/visitors] POST failed:", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
