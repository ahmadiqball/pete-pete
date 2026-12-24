import { describe, expect, it } from 'vitest'
import { receiptToDraft } from './receipt'
import { sharedOrderTotal } from './settle'
import { scannedReceiptSchema } from './schemas'

const read = (r: Record<string, unknown>) => receiptToDraft(scannedReceiptSchema.parse(r))

const totalOf = (d: ReturnType<typeof read>) =>
  sharedOrderTotal({
    id: 'e',
    type: 'shared_order',
    title: d.title,
    date: '2026-01-01',
    payers: [{ participantId: 'p', amount: 0 }],
    items: d.items.map((it, i) => ({ ...it, id: String(i), orderedBy: [] })),
    fees: d.fees,
    discount: d.discount,
  })

describe('receiptToDraft', () => {
  it('reproduces the printed total with tax, service and discount', () => {
    const d = read({
      items: [{ name: 'Nasi', qty: 2, lineTotal: 50000 }, { name: 'Ayam', qty: 1, lineTotal: 134000 }],
      tax: 18400,
      service: 9200,
      discount: 10000,
      total: 201600,
    })
    expect(d.mismatch).toBe(0)
    expect(totalOf(d)).toBe(201600)
    expect(d.fees.taxPercent).toBe(10)
  })

  it('keeps an indivisible line total exact', () => {
    const d = read({ items: [{ name: 'Es Teh', qty: 3, lineTotal: 10000 }], total: 10000 })
    expect(d.items).toEqual([{ name: 'Es Teh x3', qty: 1, priceEach: 10000 }])
  })

  it('handles tax charged on subtotal plus service', () => {
    const d = read({
      items: [{ name: 'A', qty: 1, lineTotal: 87500 }],
      service: 4375,
      tax: 9188,
      total: 101063,
    })
    expect(totalOf(d)).toBe(101063)
  })

  it('does not add tax already included in the prices', () => {
    const d = read({ items: [{ name: 'A', qty: 1, lineTotal: 55000 }], tax: 5000, total: 55000 })
    expect(d.fees.taxPercent).toBe(0)
    expect(totalOf(d)).toBe(55000)
  })

  it('leaves out both tax and discount when both are already netted', () => {
    const d = read({
      items: [{ name: 'Ticket', qty: 2, lineTotal: 60000 }],
      tax: 5455,
      discount: 60000,
      total: 60000,
    })
    expect(d.mismatch).toBe(0)
    expect(totalOf(d)).toBe(60000)
  })

  it('drops zero-price lines', () => {
    const d = read({
      items: [{ name: 'Tea', qty: 1, lineTotal: 45455 }, { name: 'Bag', qty: 1, lineTotal: 0 }],
      total: 45455,
    })
    expect(d.items).toHaveLength(1)
  })

  it('absorbs cash rounding', () => {
    const d = read({ items: [{ name: 'A', qty: 1, lineTotal: 43975 }], total: 44000 })
    expect(d.fees.other).toBe(25)
    expect(d.mismatch).toBe(0)
  })

  it('reports a real gap instead of hiding it', () => {
    const d = read({ items: [{ name: 'A', qty: 1, lineTotal: 20000 }], total: 45000 })
    expect(d.mismatch).toBe(25000)
    expect(d.fees.other).toBe(0)
  })

  it('tolerates a negative discount and a junk date', () => {
    const d = read({
      items: [{ name: 'A', qty: 1, lineTotal: 30000 }],
      discount: -5000,
      total: 25000,
      date: '2026-13-45',
    })
    expect(d.discount).toBe(5000)
    expect(d.date).toBeNull()
  })
})
