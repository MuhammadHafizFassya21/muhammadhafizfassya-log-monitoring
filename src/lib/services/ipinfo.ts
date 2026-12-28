// IP intelligence (PRD 5.3). Server-side only. Labelled an IP-BASED ESTIMATE —
// never treated as GPS. Graceful: returns null on missing key, private IP, error,
// or timeout, so a session is never blocked by the provider being down.
//
// shortcut: implemented for ipinfo.io's response shape ({city,region,country,org}).
// To use another provider, swap the fetch + parse below; the key stays in
// IP_GEOLOCATION_API_KEY (never hardcoded).

export type IpInfo = { country: string | null; region: string | null; city: string | null; isp: string | null };

export function isPublicIp(ip: string | null | undefined): boolean {
  if (!ip) return false;
  const s = ip.trim();
  if (s === "" || s === "::1" || s === "127.0.0.1" || s.startsWith("fe80:") || s.toLowerCase().startsWith("fc") || s.toLowerCase().startsWith("fd")) return false;
  // IPv4 private / link-local / loopback
  if (/^10\./.test(s)) return false;
  if (/^192\.168\./.test(s)) return false;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(s)) return false;
  if (/^169\.254\./.test(s)) return false;
  if (/^127\./.test(s)) return false;
  return true;
}

const TTL_MS = 60 * 60 * 1000;
const cache = new Map<string, { info: IpInfo; at: number }>();

export async function lookupIp(ip: string | null): Promise<IpInfo | null> {
  const key = process.env.IP_GEOLOCATION_API_KEY;
  if (!key || !isPublicIp(ip)) return null;

  const cached = cache.get(ip!);
  if (cached && Date.now() - cached.at < TTL_MS) return cached.info;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(`https://ipinfo.io/${encodeURIComponent(ip!)}/json?token=${key}`, {
      signal: controller.signal,
      headers: { accept: "application/json" },
    });
    if (!res.ok) return null;
    const d = (await res.json()) as { city?: string; region?: string; country?: string; org?: string };
    const info: IpInfo = {
      country: d.country ?? null,
      region: d.region ?? null,
      city: d.city ?? null,
      isp: d.org ?? null,
    };
    cache.set(ip!, { info, at: Date.now() });
    return info;
  } catch {
    return null; // timeout / network / parse — degrade gracefully
  } finally {
    clearTimeout(timer);
  }
}
