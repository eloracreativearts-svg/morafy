'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'
import type { CmsDoc } from '@/content/cms'
import { portfolioCategories } from '@/content/site'
import { missingAdminSettings, addUser, changePassword, createSession, deleteUser, destroySession, requireAdmin, resetPassword, sessionWith, updateUser, verifyCredentials } from '@/lib/server/auth'
import { isRole, type Permission, type Role } from '@/lib/roles'
import { describeErrors, hasRules, validateSection } from '@/lib/cmsRules'
import { CMS_TAG, readCmsDoc, resetCmsSection, saveCmsSection } from '@/lib/server/cms'
import { getDb } from '@/lib/server/db'
import { safeFileName, storageConfigured, storeFile } from '@/lib/storage'

export type ActionResult = { ok: boolean; message?: string; url?: string }

/* ---------------------------------- auth --------------------------------- */

const attempts = new Map<string, { n: number; until: number }>()

export async function loginAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const email = String(form.get('email') ?? '').trim().slice(0, 200)
  const password = String(form.get('password') ?? '').slice(0, 200)
  if (!email || !password) return { ok: false, message: 'Enter your email and password.' }
  const missing = missingAdminSettings()
  if (missing.length) return { ok: false, message: `The admin portal is not set up yet. Missing in Vercel: ${missing.join(', ')}.` }
  const key = email.toLowerCase()
  const a = attempts.get(key)
  if (a && a.n >= 5 && a.until > Date.now()) return { ok: false, message: 'Too many attempts. Please wait 10 minutes and try again.' }
  let user = null
  try {
    user = await verifyCredentials(email, password)
  } catch (err) {
    console.error('[admin] login error', err)
    return { ok: false, message: 'The admin portal is not connected yet. Check the database settings.' }
  }
  if (!user) {
    const n = (a && a.until > Date.now() ? a.n : 0) + 1
    attempts.set(key, { n, until: Date.now() + 10 * 60 * 1000 })
    return { ok: false, message: 'Email or password is incorrect.' }
  }
  attempts.delete(key)
  try {
    await createSession(user)
  } catch (err) {
    console.error('[admin] could not create session', err)
    return { ok: false, message: 'Signed in, but the session could not be created. Check ADMIN_JWT_SECRET in Vercel.' }
  }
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
  const problem = passwordProblem(next)
  if (problem) return { ok: false, message: problem }
  if (next === current) return { ok: false, message: 'Choose a new password that is different from your current one.' }
  return (await changePassword(s.id, current, next)) ? { ok: true, message: 'Password changed.' } : { ok: false, message: 'Current password is incorrect.' }
}

/** Same rule everywhere: 10–72 characters (bcrypt only uses the first 72 bytes). */
function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return 'The password must be at least 10 characters.'
  if (Buffer.byteLength(pw) > 72) return 'The password can be at most 72 characters.'
  return null
}

const NOT_ALLOWED: ActionResult = { ok: false, message: 'Your role does not allow this.' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const rolesFrom = (form: FormData): Role[] => [...new Set(form.getAll('roles').map(String))].filter(isRole)

export async function addUserAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  if (!(await sessionWith('users'))) return NOT_ALLOWED
  const email = String(form.get('email') ?? '').trim()
  const name = String(form.get('name') ?? '').trim().slice(0, 80)
  const password = String(form.get('password') ?? '')
  const roles = rolesFrom(form)
  if (!EMAIL_RE.test(email) || email.length > 200) return { ok: false, message: 'Enter a valid email address.' }
  const problem = passwordProblem(password)
  if (problem) return { ok: false, message: problem }
  if (roles.length === 0) return { ok: false, message: 'Choose at least one role.' }
  if (!(await addUser(email, name || email, password, roles))) return { ok: false, message: 'That email already has an account.' }
  revalidatePath('/admin/users')
  return { ok: true, message: `User ${email} added.` }
}

export async function updateUserAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const me = await sessionWith('users')
  if (!me) return NOT_ALLOWED
  const id = String(form.get('id') ?? '')
  const roles = rolesFrom(form)
  const active = form.get('active') === 'on'
  if (id === me.id && !active) return { ok: false, message: 'You cannot disable your own account.' }
  const res = await updateUser(id, { name: String(form.get('name') ?? '').trim().slice(0, 80) || undefined, roles, active })
  if (!res.ok) return res
  revalidatePath('/admin/users')
  return { ok: true, message: 'Saved.' }
}

export async function resetPasswordAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  if (!(await sessionWith('users'))) return NOT_ALLOWED
  const password = String(form.get('password') ?? '')
  const problem = passwordProblem(password)
  if (problem) return { ok: false, message: problem }
  const res = await resetPassword(String(form.get('id') ?? ''), password)
  return res.ok ? { ok: true, message: 'Password reset. The user has been signed out everywhere.' } : res
}

export async function deleteUserAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const me = await sessionWith('users')
  if (!me) return NOT_ALLOWED
  const id = String(form.get('id') ?? '')
  if (id === me.id) return { ok: false, message: 'You cannot delete your own account.' }
  const res = await deleteUser(id)
  if (!res.ok) return res
  revalidatePath('/admin/users')
  return { ok: true, message: 'User deleted.' }
}

/* --------------------------------- uploads -------------------------------- */

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const MAX_IMAGE = 4 * 1024 * 1024

/** Checks the file's first bytes, since the browser-reported type can be anything. */
function looksLikeImage(b: Buffer) {
  if (b.length < 12) return false
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return true // JPEG
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return true // PNG
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return true // WebP
  return b.toString('latin1', 4, 8) === 'ftyp' && /^avi[fs]$/.test(b.toString('latin1', 8, 12)) // AVIF
}

export async function uploadImageAction(form: FormData): Promise<ActionResult> {
  if (!(await sessionWith('content'))) return NOT_ALLOWED
  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: 'Choose an image to upload.' }
  if (!IMAGE_TYPES.includes(file.type)) return { ok: false, message: 'Use a JPG, PNG, WebP or AVIF image.' }
  if (file.size > MAX_IMAGE) return { ok: false, message: 'Images must be 4 MB or smaller. Please compress it and try again.' }
  if (!storageConfigured()) return { ok: false, message: 'File storage (FTP) is not configured yet.' }
  const bytes = Buffer.from(await file.arrayBuffer())
  if (!looksLikeImage(bytes)) return { ok: false, message: 'That file is not a valid JPG, PNG, WebP or AVIF image.' }
  try {
    const url = await storeFile(`images/${safeFileName(file.name, String(form.get('hint') ?? ''))}`, bytes)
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
    return {
      phone: s(o.phone, 40),
      whatsapp: s(o.whatsapp, 40),
      email: s(o.email, 200),
      address: s(o.address, 300),
      address2: s(o.address2, 150),
      city: s(o.city, 60),
      pin: s(o.pin, 6),
      hours: s(o.hours, 120),
      mapUrl: /^https?:\/\//.test(s(o.mapUrl, 500)) ? s(o.mapUrl, 500) : '',
    }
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
              ...(/^\d{4}-\d{2}-\d{2}$/.test(s(x.closes, 10)) ? { closes: s(x.closes, 10) } : {}),
              responsibilities: (Array.isArray(x.responsibilities) ? x.responsibilities : String(x.responsibilities ?? '').split('\n'))
                .map((r) => s(r, 200))
                .filter(Boolean)
                .slice(0, 12),
            }
          : null,
      30,
    ),
}

/** Which permission saving each content section needs. */
const SECTION_PERMISSION: Partial<Record<keyof CmsDoc, Permission>> = {
  contact: 'content',
  clients: 'content',
  testimonials: 'content',
  stats: 'content',
  caseStudies: 'content',
  projects: 'content',
  photos: 'content',
  jobs: 'jobs',
}

export async function saveSectionAction(key: keyof CmsDoc, value: unknown): Promise<ActionResult> {
  const perm = SECTION_PERMISSION[key]
  if (!perm || !(await sessionWith(perm))) return NOT_ALLOWED
  const sanitize = sanitizers[key]
  if (!sanitize) return { ok: false, message: 'Unknown section.' }
  // Reject instead of silently dropping items that break the rules (e.g. a job with no title).
  if (hasRules(key)) {
    const errors = validateSection(key, value)
    if (errors.length) return { ok: false, message: describeErrors(key, errors) }
    if (Array.isArray(value) && value.length > (key === 'stats' || key === 'caseStudies' ? 6 : key === 'testimonials' ? 12 : key === 'jobs' ? 30 : 60))
      return { ok: false, message: 'Not saved: too many items in this section.' }
  }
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
  const perm = SECTION_PERMISSION[key]
  if (!perm || !(await sessionWith(perm))) return NOT_ALLOWED
  await resetCmsSection(key)
  refresh()
  return { ok: true, message: 'Reset to the website defaults.' }
}

export async function setPhotoAction(slot: string, photoUrl: string | null): Promise<ActionResult> {
  if (!(await sessionWith('content'))) return NOT_ALLOWED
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
  const collection = String(form.get('collection')) as Inbox
  const id = String(form.get('id') ?? '')
  if (!INBOXES.includes(collection) || !ObjectId.isValid(id)) return
  if (!(await sessionWith(collection))) return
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
