import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { ContactCTA } from '@/components/layout/ContactCTA'
import { VisionMission } from '@/components/sections/VisionMission'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { Parallax } from '@/components/motion/Parallax'
import { Accordion } from '@/components/ui/Accordion'
import { Photo } from '@/components/ui/Photo'
import { about, machineGroups, machinery, process } from '@/content/site'
import { pageMetadata } from '@/lib/seo'
import s from '@/components/sections/Editorial.module.css'

export const metadata = pageMetadata({
  title: 'About',
  description:
    'MORAFY PRIVATE LIMITED is a signage, visual branding, printing and fabrication company in Jodhpur, Rajasthan, driven by quality, innovation and dependable project execution.',
  path: '/about',
})

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About MORAFY"
        lines={['A company', <em key="c">built on craft.</em>]}
        lede="Signage, visual branding, printing and fabrication — brought together under one roof in Jodhpur, Rajasthan."
        index="(A)"
        photo={{ slot: 'about-bg', brief: 'Inside the MORAFY workshop: signs, tools and materials in place. Wide landscape, darker on the left behind the heading.' }}
      />

      {/* Company introduction */}
      <section className="section theme-ivory" aria-labelledby="company-title">
        <div className={`container ${s.split} ${s.split75}`}>
          <div className={s.stack}>
            <Reveal>
              <p className="eyebrow">01 — Company introduction</p>
            </Reveal>
            <SplitHeading
              id="company-title"
              className={`display display-2 ${s.accent}`}
              lines={['Brand ideas,', <em key="t">turned into</em>, 'physical experiences.']}
            />
            <Reveal className="prose">
              <p className={s.lead}>{about.introduction[0]}</p>
              <p className="body-muted">{about.introduction[1]}</p>
            </Reveal>
          </div>
          <Reveal className="photo-hover">
            <div className={s.media}>
              <Photo slot="about-company" brief="Real MORAFY team in the Jodhpur workshop. Portrait, genuine environment." tone="wine" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Our story */}
      <section className="section theme-ivory-deep" aria-labelledby="story-title">
        <div className="container">
          <Reveal>
            <p className="eyebrow">02 — Our story</p>
          </Reveal>
          <h2 id="story-title" className="sr-only">
            Our story
          </h2>
          <Reveal delay={0.1}>
            <p className={s.statement} style={{ marginTop: 'var(--space-6)' }}>
              Driven by a commitment to <em>quality, innovation</em> and customer satisfaction.
            </p>
          </Reveal>
          <div className={`${s.split} ${s.top}`} style={{ marginTop: 'var(--space-8)' }}>
            <Parallax offset={40} className={s.mediaWide} cut>
              <Photo cut={false} slot="about-story" brief="Detail of a craftsperson finishing a signage element — hands, tools, material texture." tone="charcoal" />
            </Parallax>
            <Reveal className={`prose ${s.stack}`}>
              {about.story.slice(1).map((p) => (
                <p key={p} className="body-muted">
                  {p}
                </p>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Our approach */}
      <section className="section theme-ivory" aria-labelledby="approach-title">
        <div className={`container ${s.split} ${s.split57} ${s.top}`}>
          <div className={`${s.stack} ${s.sticky}`}>
            <Reveal>
              <p className="eyebrow">03 — Our approach</p>
            </Reveal>
            <SplitHeading
              id="approach-title"
              className={`display display-2 ${s.accent}`}
              lines={['From concept', <em key="i">to installation.</em>]}
            />
            <Reveal className="prose">
              {about.approach.map((p) => (
                <p key={p} className="body-muted">
                  {p}
                </p>
              ))}
            </Reveal>
          </div>
          <Reveal>
            <Accordion items={process} />
          </Reveal>
        </div>
      </section>

      <VisionMission eyebrow="04 — Vision & mission" />

      {/* Quality & craftsmanship */}
      <section className="section theme-burgundy" aria-labelledby="quality-title">
        <div className={`container ${s.split} ${s.split57}`}>
          <Reveal className="photo-hover">
            <div className={s.media}>
              <Photo slot="about-quality" brief="Macro: finished MORAFY signage showing material, edges, joins and illumination. Portrait." tone="wine" />
            </div>
          </Reveal>
          <div className={s.stack}>
            <Reveal>
              <p className="eyebrow">05 — Quality & craftsmanship</p>
            </Reveal>
            <SplitHeading
              id="quality-title"
              className={`display display-2 ${s.accentLight}`}
              lines={['Precision', 'in every', <em key="d">detail.</em>]}
            />
            <Reveal className="prose">
              {about.quality.map((p) => (
                <p key={p} className="body-muted">
                  {p}
                </p>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Manufacturing capabilities */}
      <section className="section theme-wine" aria-labelledby="capabilities-title">
        <div className="container">
          <div className={s.stack} style={{ marginBottom: 'var(--space-8)' }}>
            <Reveal>
              <p className="eyebrow">06 — Manufacturing capabilities</p>
            </Reveal>
            <SplitHeading
              id="capabilities-title"
              className={`display display-2 ${s.accentLight}`}
              lines={['Production,', <em key="h">in-house.</em>]}
            />
          </div>
          <Stagger className={`${s.cards} ${s.cards4}`}>
            {machineGroups.map((g, i) => {
              const list = machinery.filter((m) => m.group === g)
              return (
                <StaggerItem key={g} className={s.card}>
                  <span className="numeral" style={{ fontSize: 'var(--fs-lg)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className={s.cardTitle}>{g}</h3>
                  <ul role="list" className="body-muted" style={{ fontSize: 'var(--fs-sm)', display: 'grid', gap: '0.35rem' }}>
                    {list.map((m) => (
                      <li key={m.name}>{m.name}</li>
                    ))}
                  </ul>
                </StaggerItem>
              )
            })}
          </Stagger>
          <Reveal>
            <div style={{ marginTop: 'var(--space-7)' }}>
              <Link href="/infrastructure" className="btn btn-ghost-light">
                Explore our infrastructure <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <ContactCTA />
    </>
  )
}
