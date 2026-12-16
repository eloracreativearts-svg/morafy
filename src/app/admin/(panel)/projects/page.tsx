import type { Metadata } from 'next'
import { portfolio, portfolioCategories } from '@/content/site'
import { ListEditor } from '../Editor'
import { DEMO, loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Projects' }

export default async function Page() {
  const { doc, error } = await loadCms('content')
  const initial =
    doc.projects ?? portfolio.map((p) => ({ category: p.category, title: p.title ?? '', location: p.location ?? '', layout: p.layout, brief: '', photo: p.photo.src ?? '' }))
  return (
    <>
      <PageHead title="Projects" lead="The gallery on the Our Work and home pages." />
      <Notices error={error} customized={Boolean(doc.projects)} />
      <ListEditor
        section="projects"
        itemLabel="Project"
        titleKey="title"
        customized={Boolean(doc.projects)}
        sample={DEMO}
        publicHref="/our-work"
        summaryKeys={['category', 'location']}
        initial={initial}
        fields={[
          { key: 'title', label: 'Project title', group: 'Project', wide: true, placeholder: 'Illuminated fascia for a retail flagship' },
          { key: 'location', label: 'Location', group: 'Project', placeholder: 'Jodhpur, Rajasthan' },
          { key: 'category', label: 'Category', type: 'select', options: portfolioCategories, group: 'Project' },
          { key: 'layout', label: 'Tile shape', type: 'select', options: ['square', 'tall', 'wide'], group: 'Gallery tile' },
          { key: 'brief', label: 'Short description', type: 'textarea', group: 'Gallery tile', hint: 'One or two sentences.' },
          { key: 'photo', label: 'Photo', type: 'image', group: 'Gallery tile' },
        ]}
      />
    </>
  )
}
