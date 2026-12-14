'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PAGE_PERMISSION, type Permission } from '@/lib/roles'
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
  {
    label: 'Settings',
    links: [
      { href: '/admin/users', label: 'Users & roles' },
      { href: '/admin/account', label: 'My account' },
    ],
  },
]

export function AdminNav({ permissions }: { permissions: Permission[] }) {
  const path = usePathname()
  const visible = groups
    .map((g) => ({ ...g, links: g.links.filter((l) => !PAGE_PERMISSION[l.href] || permissions.includes(PAGE_PERMISSION[l.href])) }))
    .filter((g) => g.links.length > 0)
  return (
    <nav aria-label="Admin" style={{ display: 'contents' }}>
      {visible.map((g) => (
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
