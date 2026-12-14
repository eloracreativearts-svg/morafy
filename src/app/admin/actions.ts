'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'
import type { CmsDoc } from '@/content/cms'
import { portfolioCategories } from '@/content/site'
import { addAdmin, changePassword, createSession, destroySession, requireAdmin, verifyCredentials } from '@/lib/server/auth'
import { CMS_TAG, readCmsDoc, resetCmsSection, saveCmsSection } from '@/lib/server/cms'
import { getDb } from '@/lib/server/db'
import { safeFileName, storageConfigured, storeFile } from '@/lib/storage'

export type ActionResult = { ok: boolean; message?: string; url?: string }

/* ---------------------------------- auth --------------------------------- */

const attempts = new Map<string, { n: number; until: number }>()

export async function loginAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const email = String(form.get('email') ?? '')
  const password = String(form.get('password') ?? '')
  const key = email.toLowerCase()
  const a = attempts.get(key)
  if (a && a.n >= 5 && a.until > Date.now()) return { ok: false, message: 'Too many attempts. Please wait 10 minutes and try again.' }
  let session = null
  try {
    session = await verifyCredentials(email, password)
  } catch (err) {
    console.error('[admin] login error', err)
    return { ok: false, message: 'The admin portal is not connected yet. Check the database settings.' }
  }
  if (!session) {
    const n = (a && a.until > Date.now() ? a.n : 0) + 1
    attempts.set(key, { n, until: Date.now() + 10 * 60 * 1000 })
    return { ok: false, message: 'Email or password is incorrect.' }
  }
  attempts.delete(key)
  await createSession(session)
  redirect('/admin')
}

export async function logoutAction() {
  await destroySession()
  redirect('/admin/login')
}

export async function changePasswordAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const s = await requireAdmin()
  const current = String(form.get('current') ?? '')
  const next = String(form.get('next') ?? '')
  if (next.length < 10) return { ok: false, message: 'The new password must be at least 10 characters.' }
  return (await changePassword(s.email, current, next)) ? { ok: true, message: 'Password changed.' } : { ok: false, message: 'Current password is incorrect.' }
}

export async function addAdminAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const email = String(form.get('email') ?? '').trim()
  const name = String(form.get('name') ?? '').trim()
  const password = String(form.get('password') ?? '')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, message: 'Enter a valid email address.' }
  if (password.length < 10) return { ok: false, message: 'The password must be at least 10 characters.' }
  return (await addAdmin(email, name || email, password)) ? { ok: true, message: `Admin ${email} added.` } : { ok: false, message: 'That email already has an admin account.' }
}

/* --------------------------------- uploads -------------------------------- */

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const MAX_IMAGE = 4 * 1024 * 1024

export async function uploadImageAction(form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: 'Choose an image to upload.' }
  if (!IMAGE_TYPES.includes(file.type)) return { ok: false, message: 'Use a JPG, PNG, WebP or AVIF image.' }
  if (file.size > MAX_IMAGE) return { ok: false, message: 'Images must be 4 MB or smaller. Please compress it and try again.' }
  if (!storageConfigured()) return { ok: false, message: 'File storage (FTP) is not configured yet.' }
  try {
    const url = await storeFile(`images/${safeFileName(file.name, String(form.get('hint') ?? ''))}`, Buffer.from(await file.arrayBuffer()))
    return { ok: true, url }
  } catch (err) {
    console.error('[admin] upload failed', err)
    return { ok: false, message: 'Upload failed. Please try again.' }
  }
}

/* --------------------------------- content -------------------------------- */

function refresh() {
  updateTag(CMS_TAG)
  revalidatePath('/', 'layout')
}

const s = (v: unknown, max = 400) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const url = (v: unknown) => {
  const u = s(v, 1000)
  return /^https:\/\//.test(u) || u.startsWith('/') ? u : ''
}
const list = <T>(v: unknown, map: (x: Record<string, unknown>) => T | null, max = 60): T[] =>
  Array.isArray(v) ? v.slice(0, max).map((x) => (x && typeof x === 'object' ? map(x as Record<string, unknown>) : null)).filter((x): x is T => x !== null) : []
const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
const category = (v: unknown) => {
  const c = s(v)
  return ((portfolioCategories as readonly string[]).includes(c) ? c : portfolioCategories[0]) as (typeof portfolioCategories)[number]
}
const layout = (v: unknown) => (['tall', 'wide', 'square'].includes(String(v)) ? (String(v) as 'tall' | 'wide' | 'square') : 'square')

const sanitizers: { [K in keyof CmsDoc]?: (v: unknown) => CmsDoc[K] } = {
  contact: (v) => {
    const o = (v ?? {}) as Record<string, unknown>
    return { phone: s(o.phone, 40), whatsapp: s(o.whatsapp, 40), email: s(o.email, 200), address: s(o.address, 300) }
  },
  clients: (v) => list(v, (x) => (s(x.name) ? { name: s(x.name, 80), logo: url(x.logo) || undefined } : null)),
  testimonials: (v) => list(v, (x) => (s(x.quote) ? { quote: s(x.quote, 600), name: s(x.name, 80), role: s(x.role, 120) } : null), 12),
  stats: (v) => list(v, (x) => (s(x.label) ? { label: s(x.label, 60), value: s(x.value, 20) } : null), 6),
  caseStudies: (v) =>
    list(
      v,
      (x) => ({
        category: category(x.category),
        title: s(x.title, 120) || null,
        location: s(x.location, 120) || null,
        brief: s(x.brief, 600) || null,
        materials: s(x.materials, 600) || null,
        outcome: s(x.outcome, 600) || null,
        photo: url(x.photo) || undefined,
      }),
      6,
    ),
  projects: (v) =>
    list(v, (x) => ({
      category: category(x.category),
      title: s(x.title, 120) || null,
      location: s(x.location, 120) || null,
      layout: layout(x.layout),
      brief: s(x.brief, 300) || undefined,
      photo: url(x.photo) || undefined,
    })),
  jobs: (v) =>
    list(
      v,
      (x) =>
        s(x.title)
          ? {
              slug: slugify(s(x.title)),
              title: s(x.title, 120),
              department: s(x.department, 80),
              location: s(x.location, 120),
              type: s(x.type, 60),
              experience: s(x.experience, 60),
              summary: s(x.summary, 1000),
              responsibilities: (Array.isArray(x.responsibilities) ? x.responsibilities : String(x.responsibilities ?? '').split('\n'))
                .map((r) => s(r, 200))
                .filter(Boolean)
                .slice(0, 12),
            }
          : null,
      30,
    ),
}

export async function saveSectionAction(key: keyof CmsDoc, value: unknown): Promise<ActionResult> {
  await requireAdmin()
  const sanitize = sanitizers[key]
  if (!sanitize) return { ok: false, message: 'Unknown section.' }
  try {
    await saveCmsSection(key, sanitize(value) as never)
    refresh()
    return { ok: true, message: 'Saved. The live site updates within a few seconds.' }
  } catch (err) {
    console.error('[admin] save failed', err)
    return { ok: false, message: 'Could not save. Please try again.' }
  }
}

export async function resetSectionAction(key: keyof CmsDoc): Promise<ActionResult> {
  await requireAdmin()
  await resetCmsSection(key)
  refresh()
  return { ok: true, message: 'Reset to the website defaults.' }
}

export async function setPhotoAction(slot: string, photoUrl: string | null): Promise<ActionResult> {
  await requireAdmin()
  const doc = (await readCmsDoc()) ?? {}
  const photos = { ...(doc.photos ?? {}) }
  if (photoUrl) {
    const u = url(photoUrl)
    if (!u) return { ok: false, message: 'Invalid image address.' }
    photos[s(slot, 80)] = u
  } else delete photos[slot]
  await saveCmsSection('photos', photos)
  refresh()
  return { ok: true, message: photoUrl ? 'Photo updated.' : 'Photo removed.' }
}

/* ---------------------------------- inbox --------------------------------- */

const INBOXES = ['enquiries', 'applications'] as const
type Inbox = (typeof INBOXES)[number]

/** Form action for the inbox lists: fields collection, id, op ("status" | "delete") and status. */
export async function inboxAction(form: FormData) {
  await requireAdmin()
  const collection = String(form.get('collection')) as Inbox
  const id = String(form.get('id') ?? '')
  if (!INBOXES.includes(collection) || !ObjectId.isValid(id)) return
  const col = (await getDb()).collection(collection)
  if (form.get('op') === 'delete') {
    await col.deleteOne({ _id: new ObjectId(id) })
  } else {
    const status = String(form.get('status'))
    if (!['new', 'in-progress', 'done', 'archived'].includes(status)) return
    await col.updateOne({ _id: new ObjectId(id) }, { $set: { status } })
  }
  revalidatePath(`/admin/${collection}`)
}
