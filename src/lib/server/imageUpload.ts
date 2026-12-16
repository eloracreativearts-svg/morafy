import 'server-only'
import { sessionWith } from '@/lib/server/auth'
import { safeFileName, storageConfigured, storeFile } from '@/lib/storage'
import { IMAGE_MAX_BYTES, IMAGE_TYPES } from '@/lib/imageRules'

export type UploadResult = { ok: boolean; message?: string; url?: string }

function looksLikeImage(b: Buffer) {
  if (b.length < 12) return false
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return true // JPEG
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return true // PNG
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return true // WebP
  return b.toString('latin1', 4, 8) === 'ftyp' && /^avi[fs]$/.test(b.toString('latin1', 8, 12)) // AVIF
}

/** Fetches the start of a stored file to confirm it is served as an image. */
async function publiclyReachable(url: string): Promise<{ ok: boolean; why?: string }> {
  try {
    const res = await fetch(url, { headers: { Range: 'bytes=0-0' }, cache: 'no-store', signal: AbortSignal.timeout(8000) })
    void res.body?.cancel()
    const type = res.headers.get('content-type') ?? ''
    if (!res.ok) return { ok: false, why: `HTTP ${res.status}` }
    if (!type.startsWith('image/')) return { ok: false, why: `served as ${type || 'unknown type'}` }
    return { ok: true }
  } catch (err) {
    return { ok: false, why: err instanceof Error ? err.message : 'request failed' }
  }
}

/** Checks the signed-in user, the file type, size and content, then stores the image and returns its public URL. */
export async function handleImageUpload(form: FormData): Promise<UploadResult> {
  if (!(await sessionWith('content'))) return { ok: false, message: 'Your role does not allow uploading images.' }
  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: 'Choose an image to upload.' }
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) return { ok: false, message: 'Use a JPG, PNG, WebP or AVIF image.' }
  if (file.size > IMAGE_MAX_BYTES) return { ok: false, message: 'Images must be 4 MB or smaller.' }
  if (!storageConfigured()) return { ok: false, message: 'Image uploads aren’t switched on yet. Please contact your website team.' }
  const bytes = Buffer.from(await file.arrayBuffer())
  if (!looksLikeImage(bytes)) return { ok: false, message: 'That file isn’t a valid image.' }
  try {
    const url = await storeFile(`images/${safeFileName(file.name, String(form.get('hint') ?? ''))}`, bytes)
    // Make sure the file really opens at its web address before it is used anywhere.
    const reach = await publiclyReachable(url)
    if (!reach.ok) {
      console.error(`[admin] uploaded image is not reachable at ${url} (${reach.why}). Check FTP_PUBLIC_URL and FTP_BASE_DIR.`)
      return { ok: false, message: 'The image was uploaded but can’t be opened on the web yet. Please contact your website team.' }
    }
    return { ok: true, url }
  } catch (err) {
    console.error('[admin] upload failed', err)
    return { ok: false, message: 'Upload failed. Please try again.' }
  }
}
