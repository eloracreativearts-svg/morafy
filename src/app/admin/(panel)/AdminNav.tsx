'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from '../admin.module.css'

const groups = [
  { label: 'Overview', links: [{ href: '/admin', label: 'Dashboard' }] },
  {
    label: 'Website content',
    links: [
      { href: '/admin/photos', label: 'Photos' },
      { href: '/admin/projects', label: 'Projects (Our Work)' },
      { href: '/admin/case-studies', label: 'Signature projects' },
      { href: '/admin/clients', label: 'Clients' },
      { href: '/admin/testimonials', label: 'Testimonials' },
      { href: '/admin/stats', label: 'Figures' },
      { href: '/admin/jobs', label: 'Job openings' },
      { href: '/admin/contact', label: 'Contact details' },
    ],
  },
  {
    label: 'Inbox',
    links: [
      { href: '/admin/enquiries', label: 'Enquiries' },
      { href: '/admin/applications', label: 'Job applications' },
    ],
  },
  { label: 'Settings', links: [{ href: '/admin/account', label: 'Account & admins' }] },
]

export function AdminNav() {
  const path = usePathname()
  return (
    <nav aria-label="Admin" style={{ display: 'contents' }}>
      {groups.map((g) => (
        <div key={g.label} className={styles.navGroup}>
          <span className={styles.navLabel}>{g.label}</span>
          {g.links.map((l) => {
            const active = l.href === '/admin' ? path === '/admin' : path.startsWith(l.href)
            return (
              <Link key={l.href} href={l.href} className={`${styles.navLink} ${active ? styles.navActive : ''}`} aria-current={active ? 'page' : undefined}>
                {l.label}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
