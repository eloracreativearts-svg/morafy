import Link from 'next/link'
import { Logo } from '@/components/ui/Logo'
import { requireAdmin } from '@/lib/server/auth'
import { logoutAction } from '../actions'
import { AdminNav } from './AdminNav'
import styles from '../admin.module.css'

export const dynamic = 'force-dynamic'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin()
  return (
    <div className={styles.shell}>
      <aside className={styles.side}>
        <Link href="/admin" className={styles.sideLogo} aria-label="Admin dashboard">
          <Logo />
        </Link>
        <AdminNav permissions={session.permissions} />
        <div className={styles.sideFoot}>
          <span>{session.name !== session.email ? `${session.name} · ${session.email}` : session.email}</span>
          <a href="/" target="_blank" rel="noreferrer">
            View website ↗
          </a>
          <form action={logoutAction}>
            <button type="submit" className={styles.linkBtn}>
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  )
}
