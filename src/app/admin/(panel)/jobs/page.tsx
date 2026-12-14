import type { Metadata } from 'next'
import { jobs } from '@/content/site'
import { ListEditor } from '../Editor'
import { loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Job openings' }

export default async function Page() {
  const { doc, error } = await loadCms('jobs')
  return (
    <>
      <PageHead title="Job openings" lead="Roles listed on the Careers page. Applicants choose one of these (or a general application) when they apply." />
      <Notices error={error} customized={Boolean(doc.jobs)} />
      <ListEditor
        section="jobs"
        itemLabel="Job"
        titleKey="title"
        max={30}
        customized={Boolean(doc.jobs)}
        initial={doc.jobs ?? jobs}
        fields={[
          { key: 'title', label: 'Job title' },
          { key: 'department', label: 'Department', placeholder: 'Production' },
          { key: 'location', label: 'Location', placeholder: 'Jodhpur (on-site)' },
          { key: 'type', label: 'Type', placeholder: 'Full-time' },
          { key: 'experience', label: 'Experience', placeholder: '2+ years' },
          { key: 'summary', label: 'About the role', type: 'textarea' },
          { key: 'responsibilities', label: 'Responsibilities', type: 'lines', hint: 'One per line.' },
        ]}
      />
    </>
  )
}
