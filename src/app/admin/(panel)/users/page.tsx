import type { Metadata } from 'next'
import { listUsers, requirePermission } from '@/lib/server/auth'
import { PageHead } from '../PageHead'
import { UsersManager } from './UsersManager'
import styles from '../../admin.module.css'

export const metadata: Metadata = { title: 'Users & roles' }

export default async function Page() {
  const me = await requirePermission('users')
  let users: Awaited<ReturnType<typeof listUsers>> = []
  let error: string | null = null
  try {
    users = await listUsers()
  } catch (err) {
    console.error('[admin] could not list users', err)
    error = 'Could not reach the database.'
  }
  return (
    <>
      <PageHead
        title="Users & roles"
        lead="Give each person only the access they need. A user can hold several roles; they get everything those roles allow."
      />
      {error && <p className={styles.notice}>{error}</p>}
      <UsersManager
        meId={me.id}
        users={users.map((u) => ({
          ...u,
          createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : null,
          lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : null,
        }))}
      />
    </>
  )
}
