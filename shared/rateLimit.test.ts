import { describe, expect, it } from 'vitest'
import { limitMessage, scanRules, takeInMemory, type LimitStore } from './rateLimit'

const T = Date.UTC(2026, 0, 1, 10, 0, 20) // 20s into a minute

const take = (store: LimitStore, client: string, at = T) => takeInMemory(store, scanRules(client), at)

describe('scan rate limit', () => {
  it('allows 5 a minute per caller, then refuses until the next minute', () => {
    const s: LimitStore = new Map()
    for (let i = 0; i < 5; i++) expect(take(s, 'a')).toBeNull()
    expect(take(s, 'a')).toEqual({ key: 'you:minute:a', retryAfter: 40 })
    expect(take(s, 'a', T + 40_000)).toBeNull()
  })

  it('caps everyone together at 12 a minute', () => {
    const s: LimitStore = new Map()
    for (let i = 0; i < 12; i++) expect(take(s, `c${i}`)).toBeNull()
    expect(take(s, 'late')?.key).toBe('all:minute')
  })

  it('does not count refused attempts against the shared budget', () => {
    const s: LimitStore = new Map()
    for (let i = 0; i < 50; i++) take(s, 'spammer')
    expect(s.get('all:minute')?.count).toBe(5)
  })

  it('reports the daily limit, not the shorter minute one', () => {
    const s: LimitStore = new Map()
    for (let m = 0; m < 6; m++) for (let i = 0; i < 5; i++) take(s, 'a', T + m * 60_000)
    expect(take(s, 'a', T + 5 * 60_000)?.key).toBe('you:day:a')
  })

  it('words the wait for people', () => {
    expect(limitMessage({ key: 'you:minute:a', retryAfter: 1 })).toContain('1 second,')
    expect(limitMessage({ key: 'all:day', retryAfter: 18_000 })).toContain('5 hours')
  })
})
