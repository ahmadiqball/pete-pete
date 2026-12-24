/**
 * Downscale a picked photo to a JPEG small enough to upload quickly. Phone
 * photos are several MB; a receipt stays readable at 1600px on the long edge.
 * Returns base64 without the data: URL prefix.
 */
export async function photoToJpegBase64(file: File, maxEdge = 1600): Promise<string> {
  const bitmap = await createImageBitmap(file) // applies EXIF rotation
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff' // transparent PNGs would otherwise turn black
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.85).split(',')[1]!
}
