import { NextResponse, type NextRequest } from "next/server";
import { getAdminUser } from "@/lib/services/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { toCsv, type CsvCell } from "@/lib/csv";

type Row = {
  created_at: string;
  campaign_id: string;
  id: string;
  device_type: string | null;
  browser: string | null;
  operating_system: string | null;
  country: string | null;
  city: string | null;
  consent_records: { consent_type: string; consent_status: string }[];
  location_records: { latitude: number; longitude: number }[];
};

const dayIso = (d: string, addDays = 0): string | null => {
  const t = Date.parse(`${d}T00:00:00Z`);
  return Number.isNaN(t) ? null : new Date(t + addDays * 86_400_000).toISOString();
};

export async function GET(req: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const from = req.nextUrl.searchParams.get("from");
  const to = req.nextUrl.searchParams.get("to");

  const sb = await createClient();
  let q = sb
    .from("visitor_sessions")
    .select(
      "created_at, campaign_id, id, device_type, browser, operating_system, country, city, consent_records(consent_type,consent_status), location_records(latitude,longitude)"
    )
    .order("created_at", { ascending: false });

  const fromIso = from ? dayIso(from) : null;
  const toIso = to ? dayIso(to, 1) : null;
  if (fromIso) q = q.gte("created_at", fromIso);
  if (toIso) q = q.lt("created_at", toIso);

  const { data, error } = await q.limit(5000);
  if (error) {
    console.error("[api/admin/reports] query failed:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }

  const headers = [
    "visited_at", "campaign_id", "session_id", "device", "os", "browser",
    "country", "city", "accepted_consents", "gps_submitted", "latitude", "longitude",
  ];
  const rows: CsvCell[][] = ((data as Row[] | null) ?? []).map((s) => {
    const accepted = s.consent_records.filter((c) => c.consent_status === "accepted").map((c) => c.consent_type).join("|");
    const loc = s.location_records[0];
    return [
      s.created_at, s.campaign_id, s.id, s.device_type, s.operating_system, s.browser,
      s.country, s.city, accepted, loc ? "yes" : "no", loc?.latitude ?? "", loc?.longitude ?? "",
    ];
  });

  return new NextResponse(toCsv(headers, rows), {
    status: 200,
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="cybertrace-visitors.csv"',
    },
  });
}
