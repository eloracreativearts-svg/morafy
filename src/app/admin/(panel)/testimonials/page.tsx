import type { Metadata } from 'next'
import { trust } from '@/content/site'
import { ListEditor } from '../Editor'
import { DEMO, loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Testimonials' }

export default async function Page() {
  const { doc, error } = await loadCms('content')
  return (
    <>
      <PageHead title="Testimonials" lead="Genuine client quotes only, with the client's approval. The first one is featured on the home page." />
      <Notices error={error} customized={Boolean(doc.testimonials)} />
      <ListEditor
        section="testimonials"
        itemLabel="Testimonial"
        titleKey="name"
        max={12}
        customized={Boolean(doc.testimonials)}
        sample={DEMO}
        publicHref="/"
        summaryKeys={['role', 'quote']}
        initial={doc.testimonials ?? trust.testimonials}
        fields={[
          { key: 'quote', label: 'Quote', type: 'textarea', hint: 'The client’s own words, approved by them. No quotation marks needed.' },
          { key: 'name', label: 'Name', placeholder: 'Full name' },
          { key: 'role', label: 'Role and company', placeholder: 'Marketing Head, Company' },
        ]}
      />
    </>
  )
}
