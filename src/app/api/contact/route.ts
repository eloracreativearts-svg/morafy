import { validateEnquiry } from '@/lib/enquiry'
import { dbConfigured, getDb } from '@/lib/server/db'

/**
 * Project enquiry endpoint.
 * Delivery is configured with environment variables (see .env.example):
 *  - CONTACT_WEBHOOK_URL            → POSTs the enquiry as JSON
 *  - RESEND_API_KEY + CONTACT_TO_EMAIL (+ CONTACT_FROM_EMAIL) → sends an email via Resend
 * In development with nothing configured, enquiries are logged to the server console.
 */

const hits = new Map<string, { count: number; reset: number }>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5

function rateLimited(ip: string) {
  const now = Date.now()
  const entry = hits.get(ip)
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS })
    return false
  }
  entry.count += 1
  return entry.count > MAX_PER_WINDOW
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return Response.json({ ok: false, message: 'Invalid request.' }, { status: 400 })
  }

  // Honeypot — real users never fill this hidden field.
  if (typeof body.website === 'string' && body.website.length > 0) {
    return Response.json({ ok: true })
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (rateLimited(ip)) {
    return Response.json({ ok: false, message: 'Too many enquiries. Please try again in a few minutes.' }, { status: 429 })
  }

  const { data, errors } = validateEnquiry(body)
  if (Object.keys(errors).length) {
    return Response.json({ ok: false, errors, message: 'Please correct the highlighted fields.' }, { status: 422 })
  }

  const payload = { ...data, submittedAt: new Date().toISOString(), source: 'morafy-website' }

  // Store every enquiry in the admin inbox when the database is connected.
  let stored = false
  if (dbConfigured()) {
    try {
      const db = await getDb()
      await db.collection('enquiries').insertOne({ ...payload, status: 'new', createdAt: new Date() })
      stored = true
    } catch (err) {
      console.error('[contact] Could not store enquiry:', err)
    }
  }

  try {
    const webhook = process.env.CONTACT_WEBHOOK_URL
    const resendKey = process.env.RESEND_API_KEY
    const to = process.env.CONTACT_TO_EMAIL

    if (webhook) {
      const res = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`)
    } else if (resendKey && to) {
      const rows = Object.entries(data)
        .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#64152F"><b>${k}</b></td><td>${escapeHtml(v || '—').replace(/\n/g, '<br>')}</td></tr>`)
        .join('')
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || 'MORAFY Website <onboarding@resend.dev>',
          to: [to],
          reply_to: data.email,
          subject: `New project enquiry — ${data.service} — ${data.name}`,
          html: `<h2>New project enquiry</h2><table>${rows}</table>`,
        }),
      })
      if (!res.ok) throw new Error(`Resend responded ${res.status}`)
    } else if (process.env.NODE_ENV !== 'production') {
      console.info('[contact] Enquiry received (no delivery configured):', payload)
    } else if (!stored) {
      console.error('[contact] No delivery method configured — set CONTACT_WEBHOOK_URL or RESEND_API_KEY + CONTACT_TO_EMAIL.')
      return Response.json(
        { ok: false, message: 'Our enquiry form is temporarily unavailable. Please try again later.' },
        { status: 503 },
      )
    }
  } catch (err) {
    console.error('[contact] Delivery failed:', err)
    return Response.json(
      { ok: false, message: 'We couldn’t send your enquiry just now. Please try again in a moment.' },
      { status: 502 },
    )
  }

  return Response.json({ ok: true })
}
