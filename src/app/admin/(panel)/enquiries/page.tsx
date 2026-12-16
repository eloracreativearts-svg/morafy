import type { Metadata } from 'next'
import { Inbox } from '../Inbox'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Enquiries' }

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const { status, page } = await searchParams
  return (
    <>
      <PageHead title="Enquiries" lead="Project enquiries from the Contact page. They are also sent to the enquiry email or webhook if one is set up." />
      <Inbox
        collection="enquiries"
        filter={status}
        page={page}
        render={(r) => ({
          title: `${r.name ?? 'Unknown'}${r.company ? ` · ${r.company}` : ''}`,
          meta: [
            <a key="e" href={`mailto:${r.email}`}>{String(r.email ?? '')}</a>,
            <a key="p" href={`tel:${String(r.phone ?? '').replace(/\s/g, '')}`}>{String(r.phone ?? '')}</a>,
            String(r.service ?? ''),
            r.size ? `Size: ${r.size}` : '',
            r.timeline ? `Timeline: ${r.timeline}` : '',
          ],
          body: String(r.details ?? ''),
        })}
      />
    </>
  )
}
