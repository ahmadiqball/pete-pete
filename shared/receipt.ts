import type { ScannedReceipt } from './types'

/**
 * Turn a model's best-effort receipt reading into the fields of a shared_order
 * entry. Pure and deterministic: the model reads, this does the arithmetic.
 */

/** Differences up to this are cash rounding, small enough that no item fits in it. */
export const ROUNDING_TOLERANCE = 500

export interface ReceiptDraft {
  title: string
  date: string | null
  items: { name: string; qty: number; priceEach: number }[]
  fees: { taxPercent: number; service: number; other: number }
  discount: number
  /** total printed on the receipt, if the model found one */
  printedTotal: number | null
  /** printedTotal minus what the draft adds up to. 0 means it reconciles. */
  mismatch: number
}

const NAME_MAX = 80 // entry/item title limit in schemas.ts

const ALREADY_INCLUDED: ('tax' | 'service' | 'discount')[][] = [
  ['tax'],
  ['service'],
  ['discount'],
  ['tax', 'service'],
  ['tax', 'discount'],
  ['service', 'discount'],
  ['tax', 'service', 'discount'],
]

const money = (n: number | null | undefined) => Math.round(n ?? 0)

function toItem(name: string, qty: number, lineTotal: number) {
  const total = money(lineTotal)
  if (total % qty === 0) {
    return { name: name.slice(0, NAME_MAX), qty, priceEach: total / qty }
  }
  // Not evenly divisible: keep the line total exact and move qty into the name.
  const suffix = ` x${qty}`
  return { name: name.slice(0, NAME_MAX - suffix.length) + suffix, qty: 1, priceEach: total }
}

function validDate(raw: string | null | undefined): string | null {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null
  const d = new Date(`${raw}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(raw) ? raw : null
}

/** Percent such that round(subtotal * percent / 100) gives back exactly `tax`. */
function taxPercentFor(tax: number, subtotal: number): number {
  const exact = (tax * 100) / subtotal
  const short = Math.round(exact * 10_000) / 10_000
  return Math.round((subtotal * short) / 100) === tax ? short : exact
}

export function receiptToDraft(receipt: ScannedReceipt): ReceiptDraft {
  // Free toppings, bags and the like have nothing to split.
  const items = receipt.items
    .filter((it) => money(it.lineTotal) > 0)
    .map((it) => toItem(it.name, it.qty, it.lineTotal))
  const subtotal = items.reduce((a, it) => a + it.qty * it.priceEach, 0)
  const printedTotal = receipt.total == null ? null : money(receipt.total)

  const parts = {
    tax: money(receipt.tax),
    service: money(receipt.service),
    discount: money(receipt.discount),
  }
  const sum = (p: typeof parts) => subtotal + p.tax + p.service - p.discount
  const close = (p: typeof parts) =>
    printedTotal != null && Math.abs(printedTotal - sum(p)) <= ROUNDING_TOLERANCE

  // A receipt may print a tax/service/discount that is ALREADY inside the item
  // prices. If leaving some of them out is what makes the total reconcile, leave
  // them out, preferring to drop as few as possible.
  let used = parts
  if (printedTotal != null && !close(parts)) {
    const fit = ALREADY_INCLUDED.map((keys) => {
      const p = { ...parts }
      for (const k of keys) p[k] = 0
      return p
    }).find(close)
    if (fit) used = fit
  }

  let { tax, service, discount } = used
  let other = 0
  let mismatch = printedTotal == null ? 0 : printedTotal - sum(used)
  if (mismatch !== 0 && Math.abs(mismatch) <= ROUNDING_TOLERANCE) {
    if (mismatch > 0) other = mismatch
    else discount -= mismatch
    mismatch = 0
  }

  let taxPercent = 0
  if (tax > 0 && subtotal > 0 && tax <= subtotal) taxPercent = taxPercentFor(tax, subtotal)
  else other += tax

  return {
    title: (receipt.merchant?.trim() || 'Receipt').slice(0, NAME_MAX),
    date: validDate(receipt.date),
    items,
    fees: { taxPercent, service, other },
    discount,
    printedTotal,
    mismatch,
  }
}
