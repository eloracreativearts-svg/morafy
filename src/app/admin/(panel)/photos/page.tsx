import type { Metadata } from 'next'
import demoImages from '@/content/demoImages.json'
import { machinery, services } from '@/content/site'
import { DEMO, loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'
import { PhotoManager, type Slot } from './PhotoManager'

export const metadata: Metadata = { title: 'Photos' }

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function describe(key: string): { group: string; name: string } {
  const pages: Record<string, string> = {
    hero: 'Home: hero',
    intro: 'Home: introduction',
    'about-bg': 'About: page header',
    'about-company': 'About: the company',
    'about-story': 'About: our story',
    'about-quality': 'About: quality',
    'services-bg': 'Services: page header',
    'infrastructure-bg': 'Infrastructure: page header',
    'our-work-bg': 'Our Work: page header',
    'contact-bg': 'Contact: page header',
    'careers-bg': 'Careers: page header',
  }
  if (pages[key]) return { group: 'Page headers & key images', name: pages[key] }
  if (key.startsWith('mfg-')) return { group: 'Manufacturing gallery', name: `Workshop photo ${key.slice(4)}` }
  if (key.startsWith('case-')) return { group: 'Signature projects (defaults)', name: `Project story ${key.slice(5)}` }
  if (key.startsWith('work-')) return { group: 'Our Work gallery (defaults)', name: `Gallery tile ${key.slice(5)}` }
  if (key.startsWith('svc-')) {
    const rest = key.slice(4)
    const s = services.find((x) => rest === x.slug || rest.startsWith(`${x.slug}-`))
    const n = rest.match(/-(\d)$/)?.[1]
    return { group: 'Services', name: `${s?.title ?? rest}${n ? ` · detail ${n}` : ' · main'}` }
  }
  if (key.startsWith('machine-')) {
    const m = machinery.find((x) => `machine-${slug(x.name)}` === key)
    return { group: 'Machinery', name: m?.name ?? key.slice(8) }
  }
  return { group: 'Other', name: key }
}

export default async function Page() {
  const { doc, error } = await loadCms('content')
  const demo = demoImages as Record<string, { src?: string }>
  const slots: Slot[] = Object.keys(demo).map((key) => ({ key, ...describe(key), uploaded: doc.photos?.[key] ?? '', reference: DEMO ? (demo[key].src ?? '') : '' }))
  return (
    <>
      <PageHead
        title="Photos"
        lead="Every photo position on the website. Upload MORAFY's own photography to replace the placeholder or demo reference image. Changes go live as soon as you upload."
      />
      <Notices error={error} customized sampleNote={false} />
      <PhotoManager slots={slots} />
    </>
  )
}
