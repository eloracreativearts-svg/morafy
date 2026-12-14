import type { Metadata } from 'next'
import { trust } from '@/content/site'
import { ListEditor } from '../Editor'
import { loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Clients' }

export default async function Page() {
  const { doc, error } = await loadCms('content')
  const initial = doc.clients ?? trust.clientLogos.map((c) => ({ name: c.name, logo: c.src }))
  return (
    <>
      <PageHead title="Clients" lead="Client names and logos on the home page. Add a logo only with the client's permission; without one, the name is shown as a wordmark." />
      <Notices error={error} customized={Boolean(doc.clients)} />
      <ListEditor
        section="clients"
        itemLabel="Client"
        titleKey="name"
        customized={Boolean(doc.clients)}
        initial={initial}
        fields={[
          { key: 'name', label: 'Client name' },
          { key: 'logo', label: 'Logo (optional)', type: 'image' },
        ]}
      />
    </>
  )
}
