/**
 * Admin roles. A user can hold several roles; their access is the combination of all of them.
 * Shared by server code (access checks) and the admin UI (navigation, user editor).
 */

export const PERMISSIONS = ['content', 'jobs', 'enquiries', 'applications', 'users'] as const
export type Permission = (typeof PERMISSIONS)[number]

export const ROLES = {
  admin: {
    label: 'Super admin',
    description: 'Everything, including managing users and their roles.',
    permissions: ['content', 'jobs', 'enquiries', 'applications', 'users'],
  },
  content: {
    label: 'Content editor',
    description: 'Photos, projects, signature projects, clients, testimonials, figures and contact details.',
    permissions: ['content'],
  },
  hr: {
    label: 'HR / Recruitment',
    description: 'Job openings and job applications.',
    permissions: ['jobs', 'applications'],
  },
  sales: {
    label: 'Sales',
    description: 'Project enquiries from the Contact page.',
    permissions: ['enquiries'],
  },
} as const satisfies Record<string, { label: string; description: string; permissions: readonly Permission[] }>

export type Role = keyof typeof ROLES
export const ROLE_KEYS = Object.keys(ROLES) as Role[]

export function isRole(v: unknown): v is Role {
  return typeof v === 'string' && Object.hasOwn(ROLES, v)
}

export function permissionsFor(roles: readonly Role[]): Permission[] {
  const set = new Set<Permission>()
  for (const r of roles) for (const p of ROLES[r]?.permissions ?? []) set.add(p)
  return PERMISSIONS.filter((p) => set.has(p))
}

/** Which permission each admin page needs. Pages not listed (dashboard, account) need only a sign-in. */
export const PAGE_PERMISSION: Record<string, Permission> = {
  '/admin/photos': 'content',
  '/admin/projects': 'content',
  '/admin/case-studies': 'content',
  '/admin/clients': 'content',
  '/admin/testimonials': 'content',
  '/admin/stats': 'content',
  '/admin/contact': 'content',
  '/admin/jobs': 'jobs',
  '/admin/enquiries': 'enquiries',
  '/admin/applications': 'applications',
  '/admin/users': 'users',
}
