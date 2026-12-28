// shortcut: in-memory fixed-window limiter — per server instance only. On Vercel's
// multi-instance serverless this is best-effort; swap for Upstash/Redis when you
// need a shared limit across instances.

type Entry = { count: number; resetAt: number };
const buckets = new Map<string, Entry>();

export type RateResult = { ok: boolean; remaining: number; resetAt: number };

export function rateLimit(key: string, limit: number, windowMs: number): RateResult {
  const now = Date.now();

  // Opportunistic prune so the map can't grow unbounded.
  if (buckets.size > 10_000) {
    for (const [k, e] of buckets) if (now >= e.resetAt) buckets.delete(k);
  }

  const e = buckets.get(key);
  if (!e || now >= e.resetAt) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { ok: true, remaining: limit - 1, resetAt };
  }
  if (e.count >= limit) return { ok: false, remaining: 0, resetAt: e.resetAt };
  e.count += 1;
  return { ok: true, remaining: limit - e.count, resetAt: e.resetAt };
}

// Test-only: clear state between cases.
export function __resetRateLimit() {
  buckets.clear();
}
