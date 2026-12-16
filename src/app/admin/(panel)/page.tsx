import type { Metadata } from 'next'
import Link from 'next/link'
import { can, requireAdmin, type AdminSession } from '@/lib/server/auth'
import { ROLES } from '@/lib/roles'
import { getDb } from '@/lib/server/db'
import { storageConfigured } from '@/lib/storage'
import { DEMO, loadCms } from './data'
import { PageHead } from './PageHead'
import styles from '../admin.module.css'

export const metadata: Metadata = { title: 'Dashboard' }

async function counts(s: AdminSession) {
  try {
    const db = await getDb()
    const [enq, app] = await Promise.all([
      can(s, 'enquiries') ? db.collection('enquiries').countDocuments({ status: 'new' }) : 0,
      can(s, 'applications') ? db.collection('applications').countDocuments({ status: 'new' }) : 0,
    ])
    return { enq, app, ok: true }
  } catch {
    return { enq: 0, app: 0, ok: false }
  }
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const session = await requireAdmin()
  const { denied } = await searchParams
  const [{ doc }, c] = await Promise.all([loadCms(), counts(session)])
  const photos = Object.keys(doc.photos ?? {}).length
  const email = Boolean(process.env.RESEND_API_KEY && (process.env.CONTACT_TO_EMAIL || process.env.CAREERS_TO_EMAIL)) || Boolean(process.env.CONTACT_WEBHOOK_URL)
  const checks = [
    { label: 'Saving changes', ok: c.ok, note: c.ok ? 'Working' : 'Not working yet. Contact your website team.' },
    { label: 'Photo uploads', ok: storageConfigured(), note: storageConfigured() ? 'Working' : 'Not switched on yet. Contact your website team.' },
    { label: 'Email alerts', ok: email, warn: !email, note: email ? 'New enquiries and applications are also emailed' : 'Off. Check new enquiries here.' },
    ...(DEMO ? [{ label: 'Sample content', ok: false, warn: true, note: 'Shown where you haven’t added your own yet' }] : []),
  ]
  const allSections: [string, string, boolean][] = [
    ['Contact details', '/admin/contact', Boolean(doc.contact)],
    ['Projects', '/admin/projects', Boolean(doc.projects)],
    ['Signature projects', '/admin/case-studies', Boolean(doc.caseStudies)],
    ['Clients', '/admin/clients', Boolean(doc.clients)],
    ['Testimonials', '/admin/testimonials', Boolean(doc.testimonials)],
    ['Figures', '/admin/stats', Boolean(doc.stats)],
    ['Job openings', '/admin/jobs', Boolean(doc.jobs)],
  ]
  const sections = allSections.filter(([, href]) => (href === '/admin/jobs' ? can(session, 'jobs') : can(session, 'content')))
  const roleNames = session.roles.map((r) => ROLES[r].label).join(', ')
  return (
    <>
      <PageHead title="Dashboard" lead={doc.updatedAt ? `Content last updated ${new Date(doc.updatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}.` : 'Welcome. Start by uploading photos and adding your projects.'} />
      {denied && (
        <p className={styles.notice} role="status">
          Your role does not give access to that page. Ask a super admin if you need it.
        </p>
      )}
      <p className={styles.hint} style={{ marginBottom: '1rem' }}>
        Signed in as {session.name} · {roleNames}
      </p>
      <div className={styles.grid} style={{ marginBottom: '1.5rem' }}>
        {can(session, 'enquiries') && (
          <Link href="/admin/enquiries" className={styles.stat}>
            <div className={styles.statNum}>{c.enq}</div>
            <div className={styles.statLabel}>New enquiries</div>
          </Link>
        )}
        {can(session, 'applications') && (
          <Link href="/admin/applications" className={styles.stat}>
            <div className={styles.statNum}>{c.app}</div>
            <div className={styles.statLabel}>New job applications</div>
          </Link>
        )}
        {can(session, 'content') && (
          <Link href="/admin/photos" className={styles.stat}>
            <div className={styles.statNum}>{photos}</div>
            <div className={styles.statLabel}>Photos uploaded</div>
          </Link>
        )}
      </div>
      <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        {can(session, 'users') && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle} style={{ marginBottom: '1rem' }}>
              Website status
            </h2>
            <ul className={styles.checks}>
              {checks.map((k) => (
                <li key={k.label}>
                  <span className={k.ok ? styles.ok : k.warn ? styles.warn : styles.bad}>{k.ok ? 'Ready' : k.warn ? 'Note' : 'Needs setup'}</span>
                  <span>
                    <strong>{k.label}</strong> · {k.note}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {sections.length > 0 && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle} style={{ marginBottom: '1rem' }}>
              Website content
            </h2>
            <ul className={styles.checks}>
              {sections.map(([label, href, done]) => (
                <li key={href}>
                  <span className={done ? styles.ok : styles.warn}>{done ? 'Edited' : 'Not edited yet'}</span>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
