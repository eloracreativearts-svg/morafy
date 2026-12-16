import { requireAdmin } from '@/lib/server/auth'
import { AdminNav } from './AdminNav'
import styles from '../admin.module.css'

export const dynamic = 'force-dynamic'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin()
  return (
    <div className={styles.shell}>
      <AdminNav permissions={session.permissions} who={session.name !== session.email ? session.name : session.email} />
      <main className={styles.main}>{children}</main>
    </div>
  )
}
