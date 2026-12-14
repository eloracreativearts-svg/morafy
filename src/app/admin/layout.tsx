import type { Metadata } from 'next'
import styles from './admin.module.css'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · MORAFY Admin' },
  robots: { index: false, follow: false },
}

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className={styles.root}>{children}</div>
}
