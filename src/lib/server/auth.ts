import 'server-only'
import { cache } from 'react'
import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { ObjectId } from 'mongodb'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { isRole, permissionsFor, type Permission, type Role } from '@/lib/roles'
import { dbConfigured, getDb } from './db'

const COOKIE = 'morafy_admin'
const MAX_AGE = 60 * 60 * 24 * 7

/** Names of the settings the admin still needs (names only, never values). */
export function missingAdminSettings(): string[] {
  const missing: string[] = []
  if (!dbConfigured()) missing.push('MONGODB_URI')
  const s = process.env.ADMIN_JWT_SECRET
  if (!s || s.length < 32) missing.push('ADMIN_JWT_SECRET (32+ characters)')
  return missing
}

function secret() {
  const s = process.env.ADMIN_JWT_SECRET
  if (!s || s.length < 32) throw new Error('ADMIN_JWT_SECRET must be set (at least 32 characters).')
  return new TextEncoder().encode(s)
}

export type AdminSession = { id: string; email: string; name: string; roles: Role[]; permissions: Permission[] }

/**
 * Stored admin user. `roles` and `active` were added later: users saved before then have
 * neither and are treated as active super admins. `sessionVersion` goes up whenever a
 * password is reset or the user is disabled, which signs out their existing sessions.
 */
export type AdminUser = {
  _id: ObjectId
  email: string
  name: string
  passwordHash: string
  roles?: Role[]
  active?: boolean
  sessionVersion?: number
  createdAt: Date
  lastLoginAt?: Date
}

const usersCol = async () => (await getDb()).collection<AdminUser>('admin_users')
export const rolesOf = (u: Pick<AdminUser, 'roles'>): Role[] => (Array.isArray(u.roles) ? u.roles.filter(isRole) : ['admin'])
export const isActive = (u: Pick<AdminUser, 'active'>) => u.active !== false

/**
 * Checks email + password against the admin users collection. When no admin exists yet,
 * the first sign-in with ADMIN_EMAIL / ADMIN_PASSWORD creates a super admin (bcrypt-hashed).
 */
export async function verifyCredentials(email: string, password: string): Promise<AdminUser | null> {
  if (!dbConfigured()) return null
  const users = await usersCol()
  const normalized = email.trim().toLowerCase()
  const user = await users.findOne({ email: normalized })
  if (user) {
    if (!isActive(user) || !(await bcrypt.compare(password, user.passwordHash))) return null
    await users.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } })
    return user
  }
  const count = await users.countDocuments()
  const seedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const seedPassword = process.env.ADMIN_PASSWORD
  if (count === 0 && seedEmail && seedPassword && normalized === seedEmail && password === seedPassword) {
    const doc = {
      _id: new ObjectId(),
      email: seedEmail,
      name: 'Administrator',
      passwordHash: await bcrypt.hash(password, 12),
      roles: ['admin'] as Role[],
      active: true,
      sessionVersion: 0,
      createdAt: new Date(),
      lastLoginAt: new Date(),
    }
    await users.insertOne(doc)
    return doc
  }
  return null
}

export async function createSession(user: AdminUser) {
  const token = await new SignJWT({ sub: String(user._id), sv: user.sessionVersion ?? 0 })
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

/**
 * The signed-in user, read fresh from the database once per request, so role changes and
 * disabled accounts take effect immediately.
 */
export const getSession = cache(async (): Promise<AdminSession | null> => {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token || !dbConfigured()) return null
  let payload: Awaited<ReturnType<typeof jwtVerify>>['payload']
  try {
    payload = (await jwtVerify(token, secret())).payload
  } catch {
    return null // expired, tampered with, or signed with another secret: sign in again
  }
  if (typeof payload.sub !== 'string' || !ObjectId.isValid(payload.sub)) return null
  // A database failure is thrown (and shown on the admin error page) rather than
  // silently sending a signed-in user back to the login page.
  const user = await (await usersCol()).findOne({ _id: new ObjectId(payload.sub) })
  if (!user || !isActive(user) || (user.sessionVersion ?? 0) !== payload.sv) return null
  const roles = rolesOf(user)
  return { id: String(user._id), email: user.email, name: user.name, roles, permissions: permissionsFor(roles) }
})

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<AdminSession> {
  const s = await getSession()
  if (!s) redirect('/admin/login')
  return s
}

export const can = (s: AdminSession, p: Permission) => s.permissions.includes(p)

/** For pages: signed in and allowed, otherwise back to the dashboard with a notice. */
export async function requirePermission(p: Permission): Promise<AdminSession> {
  const s = await requireAdmin()
  if (!can(s, p)) redirect('/admin?denied=1')
  return s
}

/** For server actions: returns the session, or null when the user lacks the permission. */
export async function sessionWith(p: Permission): Promise<AdminSession | null> {
  const s = await requireAdmin()
  return can(s, p) ? s : null
}

export async function changePassword(id: string, current: string, next: string) {
  const users = await usersCol()
  const user = await users.findOne({ _id: new ObjectId(id) })
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return false
  await users.updateOne({ _id: user._id }, { $set: { passwordHash: await bcrypt.hash(next, 12) } })
  return true
}

/* ----------------------------- user management ----------------------------- */

export type AdminUserView = { id: string; email: string; name: string; roles: Role[]; active: boolean; createdAt: Date; lastLoginAt?: Date }

export async function listUsers(): Promise<AdminUserView[]> {
  const users = await (await usersCol()).find({}, { projection: { passwordHash: 0 } }).sort({ createdAt: 1 }).toArray()
  return users.map((u) => ({ id: String(u._id), email: u.email, name: u.name, roles: rolesOf(u), active: isActive(u), createdAt: u.createdAt, lastLoginAt: u.lastLoginAt }))
}

export async function addUser(email: string, name: string, password: string, roles: Role[]) {
  const users = await usersCol()
  const normalized = email.trim().toLowerCase()
  if (await users.findOne({ email: normalized })) return false
  await users.insertOne({
    _id: new ObjectId(),
    email: normalized,
    name,
    passwordHash: await bcrypt.hash(password, 12),
    roles,
    active: true,
    sessionVersion: 0,
    createdAt: new Date(),
  })
  return true
}

/** Number of active super admins other than `exceptId`. */
async function otherActiveSuperAdmins(exceptId: ObjectId) {
  const all = await (await usersCol()).find({ _id: { $ne: exceptId } }, { projection: { roles: 1, active: 1 } }).toArray()
  return all.filter((u) => isActive(u) && rolesOf(u).includes('admin')).length
}

export type UpdateResult = { ok: true } | { ok: false; message: string }

/** Changes a user's name, roles or active state. Always keeps at least one active super admin. */
export async function updateUser(id: string, patch: { name?: string; roles?: Role[]; active?: boolean }): Promise<UpdateResult> {
  if (!ObjectId.isValid(id)) return { ok: false, message: 'User not found.' }
  const users = await usersCol()
  const _id = new ObjectId(id)
  const user = await users.findOne({ _id })
  if (!user) return { ok: false, message: 'User not found.' }
  const roles = patch.roles ?? rolesOf(user)
  const active = patch.active ?? isActive(user)
  if (roles.length === 0) return { ok: false, message: 'Give the user at least one role.' }
  const losesSuperAdmin = rolesOf(user).includes('admin') && isActive(user) && (!roles.includes('admin') || !active)
  if (losesSuperAdmin && (await otherActiveSuperAdmins(_id)) === 0) {
    return { ok: false, message: 'There must always be at least one active super admin.' }
  }
  const $set: Partial<AdminUser> = { roles, active }
  if (patch.name !== undefined) $set.name = patch.name
  await users.updateOne({ _id }, { $set, ...(active ? {} : { $inc: { sessionVersion: 1 } }) })
  return { ok: true }
}

/** Sets a new password and signs the user out everywhere. */
export async function resetPassword(id: string, password: string): Promise<UpdateResult> {
  if (!ObjectId.isValid(id)) return { ok: false, message: 'User not found.' }
  const res = await (await usersCol()).updateOne(
    { _id: new ObjectId(id) },
    { $set: { passwordHash: await bcrypt.hash(password, 12) }, $inc: { sessionVersion: 1 } },
  )
  return res.matchedCount ? { ok: true } : { ok: false, message: 'User not found.' }
}

export async function deleteUser(id: string): Promise<UpdateResult> {
  if (!ObjectId.isValid(id)) return { ok: false, message: 'User not found.' }
  const users = await usersCol()
  const _id = new ObjectId(id)
  const user = await users.findOne({ _id })
  if (!user) return { ok: false, message: 'User not found.' }
  if (rolesOf(user).includes('admin') && isActive(user) && (await otherActiveSuperAdmins(_id)) === 0) {
    return { ok: false, message: 'There must always be at least one active super admin.' }
  }
  await users.deleteOne({ _id })
  return { ok: true }
}
