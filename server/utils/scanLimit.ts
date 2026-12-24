import { createHmac } from 'node:crypto'
import type { H3Event } from 'h3'
import { limitMessage, scanRules, takeInMemory } from '../../shared/rateLimit'
import type { LimitHit, LimitStore } from '../../shared/rateLimit'

// Used in local dev, or if the database function is unavailable. Per instance only.
const memory: LimitStore = new Map()

/** Count this scan attempt, or throw 429 with a message for the user. */
export async function enforceScanLimit(event: H3Event): Promise<void> {
  const cfg = useRuntimeConfig(event)
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
  // store a keyed hash, never the address itself
  const client = createHmac('sha256', (cfg.supabaseServiceKey as string) || 'dev')
    .update(ip)
    .digest('hex')
    .slice(0, 16)
  const rules = scanRules(client)

  let hit: LimitHit | null
  if (cfg.supabaseUrl && cfg.supabaseServiceKey) {
    const { data, error } = await useSupabase(event).rpc('take_rate_limit', { p_rules: rules })
    if (error) console.warn(`[scan limit] falling back to memory: ${error.message}`)
    hit = error ? takeInMemory(memory, rules, Date.now()) : (data as LimitHit | null)
  } else {
    hit = takeInMemory(memory, rules, Date.now())
  }
  if (!hit) return

  setResponseHeader(event, 'Retry-After', hit.retryAfter)
  throw createError({
    statusCode: 429,
    statusMessage: limitMessage(hit),
    data: { retryAfter: hit.retryAfter },
  })
}
