import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { ContactCTA } from '@/components/layout/ContactCTA'
import { PortfolioGrid } from '@/components/sections/PortfolioGrid'
import { Reveal } from '@/components/motion/Reveal'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Our Work',
  description:
    'Architectural signage, retail branding, illuminated signage, large-format printing, fabrication and corporate branding by MORAFY, Jodhpur.',
  path: '/our-work',
})

export default function OurWorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Our work"
        lines={['Identity,', <em key="m">made physical.</em>]}
        lede="Architectural signage, retail branding, illuminated signage, large-format printing, fabrication and corporate branding."
        index="(W)"
        photo={{ slot: 'our-work-bg', brief: 'A completed MORAFY illuminated sign at night. Wide landscape, subject to the right, darker on the left.' }}
      />
      <section className="section theme-ivory" aria-labelledby="work-grid-title">
        <div className="container">
          <h2 id="work-grid-title" className="sr-only">
            Project gallery
          </h2>
          <Reveal>
            <p className="body-muted prose" style={{ marginBottom: 'var(--space-7)' }}>
              We are documenting our completed installations and will publish verified projects here. For project
              references, please{' '}
              <Link href="/contact" className="link-underline" style={{ padding: 0, fontSize: 'inherit', letterSpacing: 'normal', textTransform: 'none', fontWeight: 600 }}>
                get in touch
              </Link>
              .
            </p>
          </Reveal>
          <PortfolioGrid filterable />
        </div>
      </section>
      <ContactCTA />
    </>
  )
}
