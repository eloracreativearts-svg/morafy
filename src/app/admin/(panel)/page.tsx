import type { Metadata } from 'next'
import demoImages from '@/content/demoImages.json'
import { resolveContent } from '@/content/cms'
import { trust as defaultTrust } from '@/content/site'
import { can, requireAdmin, type AdminSession } from '@/lib/server/auth'
import { ROLES } from '@/lib/roles'
import { getDb } from '@/lib/server/db'
import { storageConfigured } from '@/lib/storage'
import { DEMO, loadCms } from './data'
import { DashboardView, type Recent } from './DashboardView'

export const metadata: Metadata = { title: 'Dashboard' }

async function inbox(s: AdminSession) {
  try {
    const db = await getDb()
    const recent = async (col: 'enquiries' | 'applications', detail: (r: Record<string, unknown>) => string): Promise<Recent[]> =>
      (await db.collection(col).find({ status: { $ne: 'archived' } }).sort({ createdAt: -1 }).limit(5).toArray()).map((r) => ({
        id: String(r._id),
        name: String(r.name ?? 'Unknown'),
        detail: detail(r),
        status: String(r.status ?? 'new'),
        at: r.createdAt ? new Date(r.createdAt as string) : null,
      }))
    const [enqNew, appNew, enq, app] = await Promise.all([
      can(s, 'enquiries') ? db.collection('enquiries').countDocuments({ status: 'new' }) : 0,
      can(s, 'applications') ? db.collection('applications').countDocuments({ status: 'new' }) : 0,
      can(s, 'enquiries') ? recent('enquiries', (r) => String(r.service ?? r.company ?? '')) : [],
      can(s, 'applications') ? recent('applications', (r) => String(r.position ?? 'General application')) : [],
    ])
    return { ok: true, enqNew, appNew, enq, app }
  } catch {
    return { ok: false, enqNew: 0, appNew: 0, enq: [] as Recent[], app: [] as Recent[] }
  }
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const session = await requireAdmin()
  const { denied } = await searchParams
  const [{ doc }, box] = await Promise.all([loadCms(), inbox(session)])
  const site = resolveContent(doc)
  const content = can(session, 'content')
  const jobsAllowed = can(session, 'jobs')
  const totalPhotos = Object.keys(demoImages).length
  const uploaded = Object.keys(doc.photos ?? {}).filter((k) => k in demoImages).length
  const clients = doc.clients ? doc.clients.length : defaultTrust.clientLogos.length
  const firstName = (session.name && session.name !== session.email ? session.name : session.email.split('@')[0]).split(' ')[0]
  const roleNames = session.roles.map((r) => ROLES[r].label).join(' · ')
  const emailAlerts = Boolean(process.env.RESEND_API_KEY && (process.env.CONTACT_TO_EMAIL || process.env.CAREERS_TO_EMAIL)) || Boolean(process.env.CONTACT_WEBHOOK_URL)

  const cards = [
    can(session, 'enquiries') && { href: '/admin/enquiries', icon: 'mail', num: box.enqNew, label: 'New enquiries', accent: box.enqNew > 0 },
    can(session, 'applications') && { href: '/admin/applications', icon: 'inbox', num: box.appNew, label: 'New applications', accent: box.appNew > 0 },
    jobsAllowed && { href: '/admin/jobs', icon: 'briefcase', num: site.jobs.length, label: 'Open jobs' },
    content && { href: '/admin/projects', icon: 'grid', num: site.portfolio.length, label: 'Projects' },
    content && { href: '/admin/clients', icon: 'users', num: clients, label: 'Clients' },
    content && { href: '/admin/photos?status=missing', icon: 'image', num: totalPhotos - uploaded, label: 'Photos to upload', accent: totalPhotos - uploaded > 0 },
  ].filter(Boolean) as { href: string; icon: string; num: number; label: string; accent?: boolean }[]

  const actions = [
    content && { href: '/admin/projects?new=1', icon: 'plus', label: 'Add a project' },
    content && { href: '/admin/photos?status=missing', icon: 'upload', label: 'Upload photos' },
    jobsAllowed && { href: '/admin/jobs?new=1', icon: 'briefcase', label: 'Post a job' },
    content && { href: '/admin/testimonials?new=1', icon: 'quote', label: 'Add a testimonial' },
    can(session, 'users') && { href: '/admin/users', icon: 'users', label: 'Add a user' },
  ].filter(Boolean) as { href: string; icon: string; label: string }[]

  const health = [
    { label: 'Saving changes', ok: box.ok },
    { label: 'Photo uploads', ok: storageConfigured() },
    { label: 'Email alerts', ok: emailAlerts, soft: true },
  ]

  const sections: [string, string, boolean][] = (
    [
      ['Contact details', '/admin/contact', Boolean(doc.contact)],
      ['Projects', '/admin/projects', Boolean(doc.projects)],
      ['Signature projects', '/admin/case-studies', Boolean(doc.caseStudies)],
      ['Clients', '/admin/clients', Boolean(doc.clients)],
      ['Testimonials', '/admin/testimonials', Boolean(doc.testimonials)],
      ['Figures', '/admin/stats', Boolean(doc.stats)],
      ['Job openings', '/admin/jobs', Boolean(doc.jobs)],
    ] as [string, string, boolean][]
  ).filter(([, href]) => (href === '/admin/jobs' ? jobsAllowed : content))

  return (
    <DashboardView
      roleNames={roleNames}
      firstName={firstName}
      updatedAt={doc.updatedAt}
      denied={denied}
      showHealth={can(session, 'users') && health.some((h) => !h.ok && !h.soft)}
      health={health}
      cards={cards}
      actions={actions}
      enq={can(session, 'enquiries') ? box.enq : null}
      app={can(session, 'applications') ? box.app : null}
      boxOk={box.ok}
      sections={sections}
      demo={DEMO}
    />
  )
}
