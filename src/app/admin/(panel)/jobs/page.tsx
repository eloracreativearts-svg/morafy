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
        publicHref="/careers"
        summaryKeys={['department', 'location', 'type', 'closes']}
        initial={doc.jobs ?? jobs}
        fields={[
          { key: 'title', label: 'Job title', group: 'The role', wide: true, placeholder: 'CNC Router Operator' },
          { key: 'department', label: 'Department', placeholder: 'Production', group: 'The role' },
          { key: 'location', label: 'Location', placeholder: 'Jodhpur (on-site)', group: 'The role' },
          { key: 'type', label: 'Type', placeholder: 'Full-time', group: 'The role', hint: 'Full-time, Part-time, Contract or Internship.' },
          { key: 'experience', label: 'Experience', placeholder: '2+ years', group: 'The role' },
          { key: 'closes', label: 'Closing date', type: 'date', group: 'The role', hint: 'Optional. The role is hidden from Careers after this day.' },
          { key: 'summary', label: 'About the role', type: 'textarea', group: 'Description', hint: 'Two or three sentences on what the person will do.' },
          { key: 'responsibilities', label: 'Responsibilities', type: 'lines', group: 'Description', hint: 'One per line, up to 12.' },
        ]}
      />
    </>
  )
}
