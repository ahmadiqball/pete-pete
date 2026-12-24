import type { H3Event } from 'h3'
import { scannedReceiptSchema } from '../../shared/schemas'
import type { ScannedReceipt } from '../../shared/types'

/**
 * Server-only Gemini (Google AI Studio) client for receipt scanning.
 * Never imported by app/ code - the API key lives in runtimeConfig and never
 * reaches the browser. We call the REST generateContent endpoint directly (no
 * SDK) and ask for structured JSON via responseSchema, then re-validate with
 * Zod because a model's "structured" output is still best-effort.
 */

const endpoint = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`

const PROMPT = `You read a restaurant/shop receipt image for a bill-splitting app and return structured JSON.

Rules:
- All amounts are Indonesian Rupiah. Return plain integers: no currency symbol, no thousands separators, no decimals. Both "." and "," are thousands separators here: "Rp15.000" or "15,000" => 15000.
- items: one object per purchased line of food/goods.
    name: concise item name (no price, no qty prefix).
    qty: quantity as an integer (default 1).
    lineTotal: the printed amount for the WHOLE line, quantity included. If only a unit price is printed, multiply it by qty.
    Priced add-ons or toppings are their own items. Skip add-on lines with no price.
- Do NOT put tax, service charge, discount, subtotal, total, rounding, cash, change or payment-method lines into items. Use the dedicated fields instead.
- tax: total tax amount (PB1 / PPN) if shown, else null.
- service: service-charge amount if shown, else null.
- discount: total discount amount as a POSITIVE number if shown, else null.
- subtotal / total: as printed, else null.
- merchant: store/restaurant name, else null.
- date: receipt date as YYYY-MM-DD if determinable, else null.
- currency: ISO code (e.g. IDR) if determinable, else null.
- If the image is not a readable receipt, return {"items": []} with nulls.`

// OpenAPI-subset schema Gemini enforces on its JSON output. Kept in step with
// scannedReceiptSchema in shared/schemas.ts.
const responseSchema = {
  type: 'object',
  properties: {
    merchant: { type: 'string', nullable: true },
    date: { type: 'string', nullable: true },
    currency: { type: 'string', nullable: true },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          qty: { type: 'integer' },
          lineTotal: { type: 'number' },
        },
        required: ['name', 'qty', 'lineTotal'],
      },
    },
    subtotal: { type: 'number', nullable: true },
    tax: { type: 'number', nullable: true },
    service: { type: 'number', nullable: true },
    discount: { type: 'number', nullable: true },
    total: { type: 'number', nullable: true },
  },
  required: ['items'],
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[]
  promptFeedback?: { blockReason?: string }
}

/** Send a receipt image to Gemini and return a validated (best-effort) draft. */
export async function scanReceipt(
  event: H3Event,
  imageBase64: string,
  mimeType: string,
): Promise<ScannedReceipt> {
  const cfg = useRuntimeConfig(event)
  const key = cfg.googleAiApi as string
  const model = (cfg.geminiModel as string) || 'gemini-flash-lite-latest'
  if (!key) {
    throw createError({ statusCode: 500, statusMessage: 'Receipt scanning is not configured' })
  }

  let res: GeminiResponse
  try {
    res = await $fetch<GeminiResponse>(endpoint(model), {
      method: 'POST',
      timeout: 30_000,
      headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
      body: {
        contents: [
          {
            parts: [
              { inline_data: { mime_type: mimeType, data: imageBase64 } },
              { text: PROMPT },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema,
          temperature: 0,
        },
      },
    })
  } catch (e: unknown) {
    if ((e as { statusCode?: number })?.statusCode === 429) {
      throw createError({
        statusCode: 429,
        statusMessage: 'Lots of scans are happening right now. Try again in 60 seconds, or add items by hand.',
        data: { retryAfter: 60 },
      })
    }
    const detail =
      (e as { data?: { error?: { message?: string } } })?.data?.error?.message ||
      (e instanceof Error ? e.message : 'request failed')
    throw createError({ statusCode: 502, statusMessage: `Scan provider error: ${detail}` })
  }

  if (res.promptFeedback?.blockReason) {
    throw createError({
      statusCode: 502,
      statusMessage: `Scan blocked: ${res.promptFeedback.blockReason}`,
    })
  }

  const text = res.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ?? ''
  if (!text.trim()) {
    throw createError({ statusCode: 502, statusMessage: 'Scan returned no content' })
  }

  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Scan returned invalid JSON' })
  }

  const parsed = scannedReceiptSchema.safeParse(json)
  if (!parsed.success) {
    throw createError({ statusCode: 502, statusMessage: 'Scan did not match the expected shape' })
  }
  return parsed.data
}
