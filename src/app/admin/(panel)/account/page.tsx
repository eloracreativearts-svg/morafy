import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/server/auth'
import { PageHead } from '../PageHead'
import { AccountForms } from './AccountForms'

export const metadata: Metadata = { title: 'Account' }

export default async function Page() {
  const s = await requireAdmin()
  return (
    <>
      <PageHead title="Account & admins" lead={`Signed in as ${s.email}.`} />
      <AccountForms />
    </>
  )
}
