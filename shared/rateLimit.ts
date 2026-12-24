/**
 * Limits for receipt scanning. Fixed windows: a count per key that resets at the
 * start of each minute / UTC day. The same rules drive the Supabase function
 * (supabase/migrations/0003_rate_limits.sql) and the in-memory fallback.
 */

export interface LimitRule {
  key: string
  max: number
  seconds: number
}
export interface LimitHit {
  key: string
  retryAfter: number // seconds until that window resets
}
export type LimitStore = Map<string, { window: number; count: number }>

const MINUTE = 60
const DAY = 86_400

/** `client` identifies one caller (a hashed IP). Tune the numbers here. */
export function scanRules(client: string): LimitRule[] {
  return [
    { key: `you:minute:${client}`, max: 5, seconds: MINUTE },
    { key: `you:day:${client}`, max: 30, seconds: DAY },
    // Google's free tier allows 15 a minute; stay under it.
    { key: 'all:minute', max: 12, seconds: MINUTE },
    { key: 'all:day', max: 200, seconds: DAY },
  ]
}

/** Count one attempt, or report the full limit with the longest wait. A refused attempt counts nowhere. */
export function takeInMemory(store: LimitStore, rules: LimitRule[], nowMs: number): LimitHit | null {
  const now = nowMs / 1000
  const windowOf = (r: LimitRule) => Math.floor(now / r.seconds) * r.seconds
  const countOf = (r: LimitRule) => {
    const e = store.get(r.key)
    return e && e.window === windowOf(r) ? e.count : 0
  }
  const full = rules
    .filter((r) => countOf(r) >= r.max)
    .map((r) => ({ key: r.key, retryAfter: Math.ceil(windowOf(r) + r.seconds - now) }))
    .sort((a, b) => b.retryAfter - a.retryAfter)[0]
  if (full) return full
  for (const r of rules) store.set(r.key, { window: windowOf(r), count: countOf(r) + 1 })
  return null
}

function waitText(seconds: number): string {
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`
  if (seconds < 90) return plural(seconds, 'second')
  if (seconds < 5400) return plural(Math.ceil(seconds / 60), 'minute')
  return plural(Math.ceil(seconds / 3600), 'hour')
}

/** What the person sees. Always offers the manual way out. */
export function limitMessage(hit: LimitHit): string {
  const why = hit.key.startsWith('you:minute')
    ? "You're scanning quickly."
    : hit.key.startsWith('you:day')
      ? "You've reached today's scan limit."
      : hit.key === 'all:minute'
        ? 'Lots of scans are happening right now.'
        : "Today's scans are used up for everyone."
  return `${why} Try again in ${waitText(hit.retryAfter)}, or add items by hand.`
}
