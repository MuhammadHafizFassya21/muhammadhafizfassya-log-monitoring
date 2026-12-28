// Validate a client-supplied capture timestamp (ISO string). Returns a normalized
// ISO string, or null if invalid / out of a sane range. Rejects far-future and
// absurdly-old values to catch spoofed or broken clocks.
const MAX_FUTURE_MS = 5 * 60 * 1000; // 5 min clock skew
const MAX_PAST_MS = 24 * 60 * 60 * 1000; // 24 h

export function validateCapturedAt(input: string | undefined, now: number = Date.now()): string | null {
  if (input === undefined) return null;
  const t = Date.parse(input);
  if (Number.isNaN(t)) return null;
  if (t > now + MAX_FUTURE_MS) return null;
  if (t < now - MAX_PAST_MS) return null;
  return new Date(t).toISOString();
}
