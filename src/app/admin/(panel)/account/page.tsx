import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/server/auth'
import { ROLES } from '@/lib/roles'
import { PageHead } from '../PageHead'
import { AccountForms } from './AccountForms'

export const metadata: Metadata = { title: 'My account' }

export default async function Page() {
  const s = await requireAdmin()
  return (
    <>
      <PageHead title="My account" lead={`Signed in as ${s.email} · ${s.roles.map((r) => ROLES[r].label).join(', ')}.`} />
      <AccountForms />
    </>
  )
}
