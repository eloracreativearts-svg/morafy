import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { ContactCTA } from '@/components/layout/ContactCTA'
import { PortfolioGrid } from '@/components/sections/PortfolioGrid'
import { CaseStudies } from '@/components/sections/CaseStudies'
import { SplitHeading } from '@/components/motion/SplitHeading'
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
      <section className="section theme-ivory texture-grain" aria-labelledby="case-title">
        <div className="container">
          <Reveal>
            <p className="eyebrow">Signature projects</p>
          </Reveal>
          <SplitHeading
            id="case-title"
            className="display display-1"
            lines={['Selected', <em key="w" style={{ color: 'var(--c-accent)' }}>work.</em>]}
          />
          <div style={{ marginTop: 'var(--space-8)' }}>
            <CaseStudies />
          </div>
        </div>
      </section>
      <section className="section theme-ivory-deep" aria-labelledby="work-grid-title">
        <div className="container">
          <Reveal>
            <p className="eyebrow">Gallery</p>
          </Reveal>
          <h2 id="work-grid-title" className="display display-2" style={{ margin: 'var(--space-5) 0 var(--space-5)' }}>
            More <em style={{ color: 'var(--c-accent)' }}>projects</em>
          </h2>
          <Reveal>
            <p className="body-muted prose" style={{ marginBottom: 'var(--space-7)' }}>
              We are documenting our completed installations and will publish verified projects here. For project
              references, please{' '}
              <Link href="/contact#enquiry" className="link-underline" style={{ padding: 0, fontSize: 'inherit', letterSpacing: 'normal', textTransform: 'none', fontWeight: 600 }}>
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
