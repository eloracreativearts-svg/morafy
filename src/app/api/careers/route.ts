import { randomBytes } from 'node:crypto'
import { getContent } from '@/lib/server/cms'
import { cvContentMatches, validateApplication } from '@/lib/application'
import { storeFile, storageConfigured } from '@/lib/storage'
import { dbConfigured, getDb } from '@/lib/server/db'

/**
 * Job application endpoint (multipart/form-data).
 * The CV is stored with the configured file storage (FTP, see src/lib/storage.ts) when
 * available, and the application is delivered like project enquiries:
 *  - CAREERS_WEBHOOK_URL or CONTACT_WEBHOOK_URL → JSON (with a link to the stored CV)
 *  - RESEND_API_KEY + CAREERS_TO_EMAIL / CONTACT_TO_EMAIL → email with the CV attached
 */

const hits = new Map<string, { count: number; reset: number }>()
function rateLimited(ip: string) {
  const now = Date.now()
  const e = hits.get(ip)
  if (!e || e.reset < now) {
    hits.set(ip, { count: 1, reset: now + 10 * 60 * 1000 })
    return false
  }
  e.count += 1
  return e.count > 5
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

export async function POST(request: Request) {
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return Response.json({ ok: false, message: 'Invalid request.' }, { status: 400 })
  }
  if (String(form.get('website') ?? '').length > 0) return Response.json({ ok: true })

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (rateLimited(ip)) return Response.json({ ok: false, message: 'Too many applications. Please try again later.' }, { status: 429 })

  const file = form.get('cv')
  const cv = file instanceof File && file.size > 0 ? file : null
  const { jobs } = await getContent()
  const positions = [...jobs.map((j) => j.title), 'General application']
  const input = Object.fromEntries(['name', 'email', 'phone', 'position', 'experience', 'location', 'message'].map((k) => [k, form.get(k)]))
  const { data, errors } = validateApplication(input, cv ? { name: cv.name, size: cv.size, type: cv.type } : null, positions)
  if (Object.keys(errors).length) return Response.json({ ok: false, errors, message: 'Please correct the highlighted fields.' }, { status: 422 })

  const bytes = Buffer.from(await cv!.arrayBuffer())
  if (!cvContentMatches(bytes, cv!.name))
    return Response.json(
      { ok: false, errors: { cv: 'That file does not look like a real PDF or Word document. Please export your CV again and attach it.' }, message: 'Please correct the highlighted fields.' },
      { status: 422 },
    )
  // CVs are personal data: add an unguessable token so the public file URL can't be guessed.
  const safeName = `${Date.now()}-${randomBytes(9).toString('hex')}-${data.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 40)}${cv!.name.slice(cv!.name.lastIndexOf('.')).toLowerCase().replace(/[^.a-z0-9]/g, '')}`

  try {
    let cvUrl: string | null = null
    if (storageConfigured()) cvUrl = await storeFile(`applications/${safeName}`, bytes)

    const payload = { ...data, cvFileName: cv!.name, cvUrl, submittedAt: new Date().toISOString(), source: 'morafy-careers' }
    let stored = false
    if (dbConfigured()) {
      try {
        await (await getDb()).collection('applications').insertOne({ ...payload, status: 'new', createdAt: new Date() })
        stored = true
      } catch (err) {
        console.error('[careers] Could not store application:', err)
      }
    }
    const webhook = process.env.CAREERS_WEBHOOK_URL || process.env.CONTACT_WEBHOOK_URL
    const resendKey = process.env.RESEND_API_KEY
    const to = process.env.CAREERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL

    if (webhook) {
      const res = await fetch(webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`)
    } else if (resendKey && to) {
      const rows = Object.entries(payload)
        .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#64152F"><b>${k}</b></td><td>${escapeHtml(String(v ?? '—')).replace(/\n/g, '<br>')}</td></tr>`)
        .join('')
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || 'MORAFY Website <onboarding@resend.dev>',
          to: [to],
          reply_to: data.email,
          subject: `Job application — ${data.position} — ${data.name}`,
          html: `<h2>New job application</h2><table>${rows}</table>`,
          attachments: [{ filename: safeName, content: bytes.toString('base64') }],
        }),
      })
      if (!res.ok) throw new Error(`Email provider responded ${res.status}`)
    } else if (process.env.NODE_ENV !== 'production') {
      console.info('[careers] application (no delivery configured):', payload)
    } else if (!stored) {
      return Response.json({ ok: false, message: 'Applications are temporarily unavailable. Please email us your CV.' }, { status: 503 })
    }
    return Response.json({ ok: true })
  } catch (err) {
    console.error('[careers] delivery failed', err)
    return Response.json({ ok: false, message: 'We couldn’t send your application. Please try again or email us your CV.' }, { status: 502 })
  }
}
