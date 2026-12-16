// TEMPORARY test page, deleted before committing.
import { sampleJobs } from '@/content/sample'
import { portfolioCategories } from '@/content/site'
import demoImages from '@/content/demoImages.json'
import { ListEditor } from '../admin/(panel)/Editor'
import { ContactEditor } from '../admin/(panel)/contact/ContactEditor'
import styles from '../admin/admin.module.css'
import { PhotoManager } from '../admin/(panel)/photos/PhotoManager'

export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams
  const imgs = Object.values(demoImages as Record<string, { src?: string }>).map((x) => x.src ?? '')
  const projects = Array.from({ length: 12 }, (_, i) => ({ title: `Project ${i + 1} storefront`, location: i % 2 ? 'Jaipur, Rajasthan' : 'Jodhpur, Rajasthan', category: portfolioCategories[i % portfolioCategories.length], layout: 'square', brief: '', photo: i % 4 ? imgs[i] : '' }))
  const jobs = [...sampleJobs, { ...sampleJobs[0], title: 'Old opening', closes: '2025-01-01' }]
  return (
    <div style={{ padding: '1.5rem', background: '#f4efe8', minHeight: '100vh' }}>
      {v === 'photos' ? (
        <PhotoManager slots={Object.keys(demoImages).map((key, i) => ({ key, group: key.split('-')[0], name: key.replace(/-/g, ' '), uploaded: i % 7 === 0 ? imgs[i] : '', reference: i % 5 === 0 ? '' : imgs[i] }))} />
      ) : v === 'contact' ? (
        <ContactEditor customized={false} initial={{ address: 'Plot No. 121, Khasra No. 33/6, Tanawra Phata, Salawas Road', city: 'Jodhpur', pin: '342013', phone: '+91 97993 33000', whatsapp: '+91 97993 33000', email: 'shadab@morafy.in' }} />
      ) : v === 'jobs' ? (
        <ListEditor
          section="jobs"
          itemLabel="Job"
          titleKey="title"
          max={30}
          customized={false}
          publicHref="/careers"
          summaryKeys={['department', 'location', 'type', 'closes']}
          initial={jobs}
          fields={[
            { key: 'title', label: 'Job title', group: 'The role', wide: true },
            { key: 'department', label: 'Department', group: 'The role' },
            { key: 'location', label: 'Location', group: 'The role' },
            { key: 'type', label: 'Type', group: 'The role' },
            { key: 'experience', label: 'Experience', group: 'The role' },
            { key: 'closes', label: 'Closing date', type: 'date', group: 'The role', hint: 'Optional.' },
            { key: 'summary', label: 'About the role', type: 'textarea', group: 'Description' },
            { key: 'responsibilities', label: 'Responsibilities', type: 'lines', group: 'Description', hint: 'One per line, up to 12.' },
          ]}
        />
      ) : (
        <ListEditor
          section="projects"
          itemLabel="Project"
          titleKey="title"
          customized={false}
          sample
          publicHref="/our-work"
          summaryKeys={['category', 'location']}
          initial={projects}
          fields={[
            { key: 'title', label: 'Project title', group: 'Project', wide: true },
            { key: 'location', label: 'Location', group: 'Project' },
            { key: 'category', label: 'Category', type: 'select', options: portfolioCategories, group: 'Project' },
            { key: 'layout', label: 'Tile shape', type: 'select', options: ['square', 'tall', 'wide'], group: 'Gallery tile' },
            { key: 'brief', label: 'Short description', type: 'textarea', group: 'Gallery tile' },
            { key: 'photo', label: 'Photo', type: 'image', group: 'Gallery tile' },
          ]}
        />
      )}
      <span className={styles.hint} />
    </div>
  )
}
