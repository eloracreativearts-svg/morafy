import { handleImageUpload } from '@/lib/server/imageUpload'

/** Image upload for the admin (multipart/form-data: file, hint). Used instead of a server action so the browser can show upload progress. */
export async function POST(request: Request) {
  // Only accept uploads sent from this site's own admin pages.
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== new URL(request.url).host && origin.replace(/^https?:\/\//, '') !== request.headers.get('x-forwarded-host'))
    return Response.json({ ok: false, message: 'Upload refused.' }, { status: 403 })
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return Response.json({ ok: false, message: 'Upload failed. Please try again.' }, { status: 400 })
  }
  const res = await handleImageUpload(form)
  return Response.json(res, { status: res.ok ? 200 : 400, headers: { 'Cache-Control': 'no-store' } })
}
