import { can, getSession } from '@/lib/server/auth'
import { handleImageUpload } from '@/lib/server/imageUpload'

/** Image upload for the admin (multipart/form-data: file, hint). Used instead of a server action so the browser can show upload progress. */
// FTP upload plus the web check can take a while on a slow connection.
export const maxDuration = 60

export async function POST(request: Request) {
  // Only accept uploads sent from this site's own admin pages.
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== new URL(request.url).host && origin.replace(/^https?:\/\//, '') !== request.headers.get('x-forwarded-host'))
    return Response.json({ ok: false, message: 'Upload refused.' }, { status: 403 })
  // Check the session here (without redirecting) so the browser gets a readable answer.
  let session
  try {
    session = await getSession()
  } catch (err) {
    console.error('[admin] upload: session check failed', err)
    return Response.json({ ok: false, message: 'Uploads aren’t available right now. Please try again in a moment.' }, { status: 503 })
  }
  if (!session) return Response.json({ ok: false, message: 'You’ve been signed out. Please sign in again.' }, { status: 401 })
  if (!can(session, 'content')) return Response.json({ ok: false, message: 'Your role does not allow uploading images.' }, { status: 403 })
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return Response.json({ ok: false, message: 'Upload failed. Please try again.' }, { status: 400 })
  }
  const res = await handleImageUpload(form)
  return Response.json(res, { status: res.ok ? 200 : 400, headers: { 'Cache-Control': 'no-store' } })
}
