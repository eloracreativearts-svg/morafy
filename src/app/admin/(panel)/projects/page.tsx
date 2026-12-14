import type { Metadata } from 'next'
import { portfolio, portfolioCategories } from '@/content/site'
import { ListEditor } from '../Editor'
import { loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Projects' }

export default async function Page() {
  const { doc, error } = await loadCms('content')
  const initial =
    doc.projects ?? portfolio.map((p) => ({ category: p.category, title: p.title ?? '', location: p.location ?? '', layout: p.layout, brief: '', photo: p.photo.src ?? '' }))
  return (
    <>
      <PageHead title="Projects (Our Work)" lead="The project gallery on the Our Work page and the home page. Visitors can filter by category." />
      <Notices error={error} customized={Boolean(doc.projects)} />
      <ListEditor
        section="projects"
        itemLabel="Project"
        titleKey="title"
        customized={Boolean(doc.projects)}
        initial={initial}
        fields={[
          { key: 'title', label: 'Project title' },
          { key: 'location', label: 'Location', placeholder: 'Jodhpur, Rajasthan' },
          { key: 'category', label: 'Category', type: 'select', options: portfolioCategories },
          { key: 'layout', label: 'Tile shape', type: 'select', options: ['square', 'tall', 'wide'] },
          { key: 'brief', label: 'Short description (also used as the photo’s alt text)', type: 'textarea' },
          { key: 'photo', label: 'Photo', type: 'image' },
        ]}
      />
    </>
  )
}
