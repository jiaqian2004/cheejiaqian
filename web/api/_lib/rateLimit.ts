/**
 * In-memory, per-IP sliding-window rate limiter.
 *
 * Limitation (accepted for now): each serverless instance has its own memory,
 * and instances are recycled, so the limits are "best effort", not exact.
 * The hard backstop is the spend limit in the Anthropic Console. Upgrade to a
 * shared store (e.g. Upstash Redis) if the endpoint ever gets abused.
 */

const WINDOWS = [
  { ms: 60_000, max: 10 }, // 10 requests per minute
  { ms: 24 * 60 * 60_000, max: 40 }, // 40 requests per day
]
const LONGEST_WINDOW_MS = Math.max(...WINDOWS.map((w) => w.ms))

const hits = new Map<string, number[]>()

/** Records a request from `ip` and returns false if it is over any limit. */
export function allowRequest(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < LONGEST_WINDOW_MS)

  const overLimit = WINDOWS.some(({ ms, max }) => recent.filter((t) => now - t < ms).length >= max)
  if (!overLimit) recent.push(now)
  hits.set(ip, recent)

  // Keep memory bounded: occasionally drop IPs with no recent requests.
  if (hits.size > 5_000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= LONGEST_WINDOW_MS)) hits.delete(key)
    }
  }
  return !overLimit
}

/** Vercel puts the visitor's IP first in x-forwarded-for. */
export function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}
