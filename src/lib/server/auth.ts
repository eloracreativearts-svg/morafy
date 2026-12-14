import 'server-only'
import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { dbConfigured, getDb } from './db'

const COOKIE = 'morafy_admin'
const MAX_AGE = 60 * 60 * 24 * 7

function secret() {
  const s = process.env.ADMIN_JWT_SECRET
  if (!s || s.length < 32) throw new Error('ADMIN_JWT_SECRET must be set (at least 32 characters).')
  return new TextEncoder().encode(s)
}

export type AdminSession = { email: string; name: string }

type AdminUser = { email: string; name: string; passwordHash: string; createdAt: Date }

/**
 * Checks email + password against the admin users collection. When no admin exists yet,
 * the first sign-in with ADMIN_EMAIL / ADMIN_PASSWORD creates the account (bcrypt-hashed).
 */
export async function verifyCredentials(email: string, password: string): Promise<AdminSession | null> {
  if (!dbConfigured()) return null
  const db = await getDb()
  const users = db.collection<AdminUser>('admin_users')
  const normalized = email.trim().toLowerCase()
  const user = await users.findOne({ email: normalized })
  if (user) {
    return (await bcrypt.compare(password, user.passwordHash)) ? { email: user.email, name: user.name } : null
  }
  const count = await users.countDocuments()
  const seedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const seedPassword = process.env.ADMIN_PASSWORD
  if (count === 0 && seedEmail && seedPassword && normalized === seedEmail && password === seedPassword) {
    const doc: AdminUser = { email: seedEmail, name: 'Administrator', passwordHash: await bcrypt.hash(password, 12), createdAt: new Date() }
    await users.insertOne(doc)
    return { email: doc.email, name: doc.name }
  }
  return null
}

export async function createSession(session: AdminSession) {
  const token = await new SignJWT({ ...session })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret())
  const jar = await cookies()
  jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: MAX_AGE })
}

export async function destroySession() {
  const jar = await cookies()
  jar.delete(COOKIE)
}

export async function getSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secret())
    return { email: String(payload.email), name: String(payload.name) }
  } catch {
    return null
  }
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<AdminSession> {
  const s = await getSession()
  if (!s) redirect('/admin/login')
  return s
}

export async function changePassword(email: string, current: string, next: string) {
  const db = await getDb()
  const users = db.collection<AdminUser>('admin_users')
  const user = await users.findOne({ email })
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return false
  await users.updateOne({ email }, { $set: { passwordHash: await bcrypt.hash(next, 12) } })
  return true
}

export async function addAdmin(email: string, name: string, password: string) {
  const db = await getDb()
  const users = db.collection<AdminUser>('admin_users')
  const normalized = email.trim().toLowerCase()
  if (await users.findOne({ email: normalized })) return false
  await users.insertOne({ email: normalized, name, passwordHash: await bcrypt.hash(password, 12), createdAt: new Date() })
  return true
}
