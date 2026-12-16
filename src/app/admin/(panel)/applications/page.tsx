import type { Metadata } from 'next'
import { Inbox } from '../Inbox'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Job applications' }

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const { status, page } = await searchParams
  return (
    <>
      <PageHead title="Job applications" lead="Applications from the Careers page, with the CV stored in your file storage." />
      <Inbox
        collection="applications"
        filter={status}
        page={page}
        render={(r) => ({
          title: `${r.name ?? 'Unknown'} · ${r.position ?? 'General application'}`,
          meta: [
            <a key="e" href={`mailto:${r.email}`}>{String(r.email ?? '')}</a>,
            <a key="p" href={`tel:${String(r.phone ?? '').replace(/\s/g, '')}`}>{String(r.phone ?? '')}</a>,
            r.location ? String(r.location) : '',
            r.experience ? `Experience: ${r.experience}` : '',
            typeof r.cvUrl === 'string' && r.cvUrl.startsWith('https://') ? (
              <a key="cv" href={r.cvUrl} target="_blank" rel="noreferrer">
                Download CV ({String(r.cvFileName ?? 'file')})
              </a>
            ) : r.cvFileName ? (
              `CV: ${r.cvFileName} (sent by email)`
            ) : (
              ''
            ),
          ],
          body: String(r.message ?? ''),
        })}
      />
    </>
  )
}
