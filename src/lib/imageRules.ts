/** Image upload limits, shared by the browser (checked before sending) and the server. */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const
export const IMAGE_ACCEPT = IMAGE_TYPES.join(',')
export const IMAGE_MAX_BYTES = 4 * 1024 * 1024

/** A short, friendly problem with a picked file, or null when it can be uploaded. */
export function imageFileError(file: { type: string; size: number }): string | null {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) return 'Use a JPG, PNG, WebP or AVIF image.'
  if (file.size > IMAGE_MAX_BYTES) return `This image is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 4 MB.`
  return null
}
