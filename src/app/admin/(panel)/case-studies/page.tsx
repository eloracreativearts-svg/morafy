import type { Metadata } from 'next'
import { caseStudies, portfolioCategories } from '@/content/site'
import { ListEditor } from '../Editor'
import { DEMO, loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Signature projects' }

export default async function Page() {
  const { doc, error } = await loadCms('content')
  const initial =
    doc.caseStudies ??
    caseStudies.map((c) => ({ ...c, title: c.title ?? '', location: c.location ?? '', brief: c.brief ?? '', materials: c.materials ?? '', outcome: c.outcome ?? '', photo: c.photo.src ?? '' }))
  return (
    <>
      <PageHead title="Signature projects" lead="The detailed project stories (brief, materials and outcome) on the Our Work page." />
      <Notices error={error} customized={Boolean(doc.caseStudies)} />
      <ListEditor
        section="caseStudies"
        itemLabel="Project story"
        titleKey="title"
        max={6}
        customized={Boolean(doc.caseStudies)}
        sample={DEMO}
        publicHref="/our-work"
        summaryKeys={['category', 'location']}
        initial={initial}
        fields={[
          { key: 'title', label: 'Title', group: 'Project', wide: true },
          { key: 'location', label: 'Location', group: 'Project', placeholder: 'Jaipur, Rajasthan' },
          { key: 'category', label: 'Category', type: 'select', options: portfolioCategories, group: 'Project' },
          { key: 'brief', label: 'The brief', type: 'textarea', group: 'The story', hint: 'What the client needed.' },
          { key: 'materials', label: 'Materials and process', type: 'textarea', group: 'The story', hint: 'How MORAFY made it: materials, machines, finishing.' },
          { key: 'outcome', label: 'Outcome', type: 'textarea', group: 'The story', hint: 'The result for the client. Only facts the client has confirmed.' },
          { key: 'photo', label: 'Photo', type: 'image', group: 'Photo' },
        ]}
      />
    </>
  )
}
