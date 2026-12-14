import type { Metadata } from 'next'
import Link from 'next/link'
import { getDb } from '@/lib/server/db'
import { storageConfigured } from '@/lib/storage'
import { DEMO, loadCms } from './data'
import { PageHead } from './PageHead'
import styles from '../admin.module.css'

export const metadata: Metadata = { title: 'Dashboard' }

async function counts() {
  try {
    const db = await getDb()
    const [enq, app] = await Promise.all([
      db.collection('enquiries').countDocuments({ status: 'new' }),
      db.collection('applications').countDocuments({ status: 'new' }),
    ])
    return { enq, app, ok: true }
  } catch {
    return { enq: 0, app: 0, ok: false }
  }
}

export default async function Dashboard() {
  const [{ doc }, c] = await Promise.all([loadCms(), counts()])
  const photos = Object.keys(doc.photos ?? {}).length
  const email = Boolean(process.env.RESEND_API_KEY && (process.env.CONTACT_TO_EMAIL || process.env.CAREERS_TO_EMAIL)) || Boolean(process.env.CONTACT_WEBHOOK_URL)
  const checks = [
    { label: 'Database (MongoDB)', ok: c.ok, note: c.ok ? 'Connected' : 'Not connected: content cannot be saved' },
    { label: 'File storage (FTP)', ok: storageConfigured(), note: storageConfigured() ? 'Ready for uploads' : 'Not configured: uploads are disabled' },
    { label: 'Email / webhook delivery', ok: email, note: email ? 'Enquiries and applications are also emailed' : 'Not set: submissions are only saved here' },
    { label: 'Demo content', ok: !DEMO, warn: DEMO, note: DEMO ? 'On: empty sections show tagged samples' : 'Off' },
  ]
  const sections: [string, string, boolean][] = [
    ['Contact details', '/admin/contact', Boolean(doc.contact)],
    ['Projects', '/admin/projects', Boolean(doc.projects)],
    ['Signature projects', '/admin/case-studies', Boolean(doc.caseStudies)],
    ['Clients', '/admin/clients', Boolean(doc.clients)],
    ['Testimonials', '/admin/testimonials', Boolean(doc.testimonials)],
    ['Figures', '/admin/stats', Boolean(doc.stats)],
    ['Job openings', '/admin/jobs', Boolean(doc.jobs)],
  ]
  return (
    <>
      <PageHead title="Dashboard" lead={doc.updatedAt ? `Content last updated ${new Date(doc.updatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}.` : 'Welcome. Start by uploading photos and adding your projects.'} />
      <div className={styles.grid} style={{ marginBottom: '1.5rem' }}>
        <Link href="/admin/enquiries" className={styles.stat}>
          <div className={styles.statNum}>{c.enq}</div>
          <div className={styles.statLabel}>New enquiries</div>
        </Link>
        <Link href="/admin/applications" className={styles.stat}>
          <div className={styles.statNum}>{c.app}</div>
          <div className={styles.statLabel}>New job applications</div>
        </Link>
        <Link href="/admin/photos" className={styles.stat}>
          <div className={styles.statNum}>{photos}</div>
          <div className={styles.statLabel}>Photos uploaded</div>
        </Link>
      </div>
      <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <section className={styles.card}>
          <h2 className={styles.cardTitle} style={{ marginBottom: '1rem' }}>
            Setup
          </h2>
          <ul className={styles.checks}>
            {checks.map((k) => (
              <li key={k.label}>
                <span className={k.ok ? styles.ok : k.warn ? styles.warn : styles.bad}>{k.ok ? 'OK' : k.warn ? 'Note' : 'Action'}</span>
                <span>
                  <strong>{k.label}</strong> · {k.note}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.card}>
          <h2 className={styles.cardTitle} style={{ marginBottom: '1rem' }}>
            Website content
          </h2>
          <ul className={styles.checks}>
            {sections.map(([label, href, done]) => (
              <li key={href}>
                <span className={done ? styles.ok : styles.warn}>{done ? 'Managed' : 'Default'}</span>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
