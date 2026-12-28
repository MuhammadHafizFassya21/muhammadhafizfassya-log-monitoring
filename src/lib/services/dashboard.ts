import { createClient } from "@/lib/supabase/server";

// Admin reads go through the authenticated server client, so Row Level Security
// (is_admin) governs access — not the service role. Non-admins get nothing.

export type OverviewStats = {
  totalVisitors: number;
  todayVisitors: number;
  consentGranted: number;
  consentDeclined: number;
  gpsShared: number;
  cameraTests: number;
};

export type SessionRow = {
  id: string;
  created_at: string;
  device_type: string | null;
  browser: string | null;
  operating_system: string | null;
  city: string | null;
  country: string | null;
};

export type ConsentRow = { consent_type: string; consent_status: string; created_at: string };
export type ActivityRow = { event_type: string; metadata: Record<string, unknown> | null; created_at: string };
export type LocationRow = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  source: string;
  captured_at: string | null;
  created_at: string;
};

const countHead = { count: "exact" as const, head: true };

export async function getOverviewStats(): Promise<OverviewStats> {
  const sb = await createClient();
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const iso = dayStart.toISOString();

  const [total, today, granted, declined, gps, camera] = await Promise.all([
    sb.from("visitor_sessions").select("*", countHead),
    sb.from("visitor_sessions").select("*", countHead).gte("created_at", iso),
    sb.from("consent_records").select("*", countHead).eq("consent_status", "accepted"),
    sb.from("consent_records").select("*", countHead).eq("consent_status", "declined"),
    sb.from("location_records").select("*", countHead),
    sb.from("activity_logs").select("*", countHead).eq("event_type", "CAMERA_TEST_STARTED"),
  ]);

  return {
    totalVisitors: total.count ?? 0,
    todayVisitors: today.count ?? 0,
    consentGranted: granted.count ?? 0,
    consentDeclined: declined.count ?? 0,
    gpsShared: gps.count ?? 0,
    cameraTests: camera.count ?? 0,
  };
}

// shortcut: UTC day boundaries for date filters — fine for a dashboard; revisit if
// per-viewer timezone filtering is ever needed.
function dayStartIso(d: string): string | null {
  const t = Date.parse(`${d}T00:00:00Z`);
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}
function dayAfterIso(d: string): string | null {
  const t = Date.parse(`${d}T00:00:00Z`);
  return Number.isNaN(t) ? null : new Date(t + 86_400_000).toISOString();
}

export type DateRange = { from?: string; to?: string };

export async function listSessions(
  { limit = 25, offset = 0, from, to }: { limit?: number; offset?: number } & DateRange
): Promise<{ rows: SessionRow[]; total: number }> {
  const sb = await createClient();
  let q = sb
    .from("visitor_sessions")
    .select("id, created_at, device_type, browser, operating_system, city, country", { count: "exact" })
    .order("created_at", { ascending: false });

  const fromIso = from ? dayStartIso(from) : null;
  const toIso = to ? dayAfterIso(to) : null;
  if (fromIso) q = q.gte("created_at", fromIso);
  if (toIso) q = q.lt("created_at", toIso);

  const { data, count } = await q.range(offset, offset + limit - 1);
  return { rows: (data as SessionRow[] | null) ?? [], total: count ?? 0 };
}

export type Dist = { name: string; count: number }[];
export type ChartData = {
  overTime: { date: string; count: number }[];
  devices: Dist;
  browsers: Dist;
  os: Dist;
};

export async function getChartData(): Promise<ChartData> {
  const sb = await createClient();
  // shortcut: aggregate in JS over the most recent 10k sessions; move to a SQL view
  // or RPC if data volume outgrows that.
  const { data } = await sb
    .from("visitor_sessions")
    .select("created_at, device_type, browser, operating_system")
    .order("created_at", { ascending: false })
    .limit(10_000);
  const rows = (data as { created_at: string; device_type: string | null; browser: string | null; operating_system: string | null }[] | null) ?? [];

  const dist = (pick: (r: (typeof rows)[number]) => string | null): Dist => {
    const m = new Map<string, number>();
    for (const r of rows) {
      const k = pick(r) ?? "Unknown";
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days: string[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  const byDay = new Map(days.map((d) => [d, 0]));
  for (const r of rows) {
    const d = new Date(r.created_at).toISOString().slice(0, 10);
    if (byDay.has(d)) byDay.set(d, byDay.get(d)! + 1);
  }

  return {
    overTime: days.map((d) => ({ date: d.slice(5), count: byDay.get(d)! })),
    devices: dist((r) => r.device_type),
    browsers: dist((r) => r.browser),
    os: dist((r) => r.operating_system),
  };
}

function tally<T>(rows: T[], pick: (r: T) => string | null): Dist {
  const m = new Map<string, number>();
  for (const r of rows) {
    const k = pick(r) ?? "Unknown";
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

export type GeoRow = { id: string; created_at: string; ip_address: string | null; country: string | null; region: string | null; city: string | null; isp: string | null };
export type GeoIntel = { countries: Dist; cities: Dist; isps: Dist; recent: GeoRow[] };

export async function getGeoDistributions(): Promise<GeoIntel> {
  const sb = await createClient();
  const { data } = await sb
    .from("visitor_sessions")
    .select("id, created_at, ip_address, country, region, city, isp")
    .order("created_at", { ascending: false })
    .limit(10_000);
  const rows = (data as GeoRow[] | null) ?? [];
  return {
    countries: tally(rows, (r) => r.country),
    cities: tally(rows, (r) => (r.city ? `${r.city}${r.country ? ", " + r.country : ""}` : null)),
    isps: tally(rows, (r) => r.isp),
    recent: rows.slice(0, 50),
  };
}

export type GpsPoint = { id: string; session_id: string; latitude: number; longitude: number; accuracy: number | null; created_at: string };

export async function getAllLocations(limit = 500): Promise<GpsPoint[]> {
  const sb = await createClient();
  const { data } = await sb
    .from("location_records")
    .select("id, session_id, latitude, longitude, accuracy, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as GpsPoint[] | null) ?? [];
}

export type ActivityFeedRow = { id: string; session_id: string; event_type: string; created_at: string };

export async function getRecentActivity(limit = 100): Promise<ActivityFeedRow[]> {
  const sb = await createClient();
  const { data } = await sb
    .from("activity_logs")
    .select("id, session_id, event_type, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as ActivityFeedRow[] | null) ?? [];
}

export type CampaignRow = { id: string; name: string; description: string | null; status: string; created_at: string; visitors: number };

export async function getCampaignsWithCounts(): Promise<CampaignRow[]> {
  const sb = await createClient();
  const { data } = await sb
    .from("campaigns")
    .select("id, name, description, status, created_at, visitor_sessions(count)")
    .order("created_at", { ascending: false });
  type Raw = Omit<CampaignRow, "visitors"> & { visitor_sessions: { count: number }[] };
  return ((data as Raw[] | null) ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    status: c.status,
    created_at: c.created_at,
    visitors: c.visitor_sessions?.[0]?.count ?? 0,
  }));
}

export type SessionDetail = {
  session: Record<string, unknown>;
  consents: ConsentRow[];
  location: LocationRow | null;
  activity: ActivityRow[];
};

export async function getSessionDetail(id: string): Promise<SessionDetail | null> {
  const sb = await createClient();
  const { data: session } = await sb.from("visitor_sessions").select("*").eq("id", id).maybeSingle();
  if (!session) return null;

  const [consents, location, activity] = await Promise.all([
    sb.from("consent_records").select("consent_type, consent_status, created_at").eq("session_id", id).order("created_at", { ascending: false }),
    sb.from("location_records").select("latitude, longitude, accuracy, source, captured_at, created_at").eq("session_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    sb.from("activity_logs").select("event_type, metadata, created_at").eq("session_id", id).order("created_at", { ascending: true }),
  ]);

  return {
    session: session as Record<string, unknown>,
    consents: (consents.data as ConsentRow[] | null) ?? [],
    location: (location.data as LocationRow | null) ?? null,
    activity: (activity.data as ActivityRow[] | null) ?? [],
  };
}
