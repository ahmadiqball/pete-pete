import { scanInputSchema } from '../../shared/schemas'

/**
 * POST /api/scan - read a receipt photo and return a structured (best-effort)
 * draft the client can review before turning it into a shared_order entry.
 * Body: { imageBase64, mimeType }. Returns a ScannedReceipt (never stored here).
 */
export default defineEventHandler(async (event) => {
  const { imageBase64, mimeType } = await readValidated(event, scanInputSchema)
  await enforceScanLimit(event) // after validation, so bad requests cost nothing
  return await scanReceipt(event, imageBase64, mimeType)
})
