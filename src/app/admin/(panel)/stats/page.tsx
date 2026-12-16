import type { Metadata } from 'next'
import { trust } from '@/content/site'
import { ListEditor } from '../Editor'
import { loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Figures' }

export default async function Page() {
  const { doc, error } = await loadCms('content')
  return (
    <>
      <PageHead title="Figures" lead="Up to six confirmed figures on the home page, such as projects delivered. Leave a value empty to show it as “to be confirmed”." />
      <Notices error={error} customized={Boolean(doc.stats)} />
      <ListEditor
        section="stats"
        itemLabel="Figure"
        titleKey="label"
        max={6}
        customized={Boolean(doc.stats)}
        publicHref="/"
        summaryKeys={['value']}
        initial={doc.stats ?? trust.stats.map((s) => ({ label: s.label, value: s.value ?? '' }))}
        fields={[
          { key: 'value', label: 'Value', placeholder: '500+', hint: 'Starts with a number. Leave empty to show “to be confirmed”.' },
          { key: 'label', label: 'Label', placeholder: 'Projects delivered' },
        ]}
      />
    </>
  )
}
