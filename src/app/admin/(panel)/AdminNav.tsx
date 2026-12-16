'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Logo } from '@/components/ui/Logo'
import { PAGE_PERMISSION, type Permission } from '@/lib/roles'
import { logoutAction } from '../actions'
import { Icon } from './icons'
import styles from '../admin.module.css'

const groups = [
  { label: 'Overview', links: [{ href: '/admin', label: 'Dashboard', icon: 'home' }] },
  {
    label: 'Website content',
    links: [
      { href: '/admin/photos', label: 'Photos', icon: 'image' },
      { href: '/admin/projects', label: 'Projects', icon: 'grid' },
      { href: '/admin/case-studies', label: 'Signature projects', icon: 'star' },
      { href: '/admin/clients', label: 'Clients', icon: 'users' },
      { href: '/admin/testimonials', label: 'Testimonials', icon: 'quote' },
      { href: '/admin/stats', label: 'Figures', icon: 'chart' },
      { href: '/admin/jobs', label: 'Job openings', icon: 'briefcase' },
      { href: '/admin/contact', label: 'Contact details', icon: 'phone' },
    ],
  },
  {
    label: 'Inbox',
    links: [
      { href: '/admin/enquiries', label: 'Enquiries', icon: 'mail' },
      { href: '/admin/applications', label: 'Job applications', icon: 'inbox' },
    ],
  },
  {
    label: 'Settings',
    links: [
      { href: '/admin/users', label: 'Users & roles', icon: 'shield' },
      { href: '/admin/account', label: 'My account', icon: 'user' },
    ],
  },
]

/** Sidebar on desktop; a top bar with a collapsible menu on phones. */
export function AdminNav({ permissions, who }: { permissions: Permission[]; who: string }) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  const visible = groups
    .map((g) => ({ ...g, links: g.links.filter((l) => !PAGE_PERMISSION[l.href] || permissions.includes(PAGE_PERMISSION[l.href])) }))
    .filter((g) => g.links.length > 0)
  return (
    <aside className={`${styles.side} ${open ? styles.sideOpen : ''}`}>
      <div className={styles.sideTop}>
        <Link href="/admin" className={styles.sideLogo} aria-label="Admin dashboard">
          <Logo />
        </Link>
        <button type="button" className={styles.menuBtn} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="admin-menu">
          <Icon name={open ? 'close' : 'menu'} size={20} />
          <span>{open ? 'Close' : 'Menu'}</span>
        </button>
      </div>
      <div id="admin-menu" className={styles.sideMenu}>
        <nav aria-label="Admin">
          {visible.map((g) => (
            <div key={g.label} className={styles.navGroup}>
              <span className={styles.navLabel}>{g.label}</span>
              {g.links.map((l) => {
                const active = l.href === '/admin' ? path === '/admin' : path.startsWith(l.href)
                return (
                  <Link key={l.href} href={l.href} className={`${styles.navLink} ${active ? styles.navActive : ''}`} aria-current={active ? 'page' : undefined}>
                    <Icon name={l.icon} />
                    {l.label}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>
        <div className={styles.sideFoot}>
          <span className={styles.sideWho}>{who}</span>
          <a href="/" target="_blank" rel="noreferrer" className={styles.navLink}>
            <Icon name="external" />
            View website
          </a>
          <form action={logoutAction}>
            <button type="submit" className={styles.navLink}>
              <Icon name="logout" />
              Sign out
            </button>
          </form>
        </div>
      </div>
    </aside>
  )
}
