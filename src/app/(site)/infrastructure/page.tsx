import { PageHero } from '@/components/layout/PageHero'
import { ContactCTA } from '@/components/layout/ContactCTA'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { Photo } from '@/components/ui/Photo'
import { machineGroups, machinery } from '@/content/site'
import { pageMetadata } from '@/lib/seo'
import styles from './infrastructure.module.css'

export const metadata = pageMetadata({
  title: 'Infrastructure & Machinery',
  description:
    'MORAFY’s in-house production infrastructure in Jodhpur: HP Latex 365, Epson S60670 and Spectra Starfire printers, CNC router, laser machine, vinyl plotter, ACP cutting & grooving, welding and lamination equipment.',
  path: '/infrastructure',
})

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export default function InfrastructurePage() {
  let counter = 0
  return (
    <>
      <PageHero
        eyebrow="Infrastructure & machinery"
        lines={['The machinery', <em key="b">behind the brand.</em>]}
        lede="Our production infrastructure is equipped with specialized machinery and equipment to support a wide range of signage, printing and fabrication requirements."
        index="(I)"
        photo={{ slot: 'infrastructure-bg', brief: 'MORAFY’s production floor at work: welding, cutting or routing in progress. Wide landscape, subject to the right, darker on the left.' }}
      />

      <section className="section theme-ivory" aria-labelledby="index-title">
        <div className={`container ${styles.indexLayout}`}>
          <div className={styles.indexHead}>
            <Reveal>
              <p className="eyebrow">Machinery &amp; equipment</p>
            </Reveal>
            <SplitHeading
              id="index-title"
              className={`display display-2 ${styles.accent}`}
              lines={['Eleven machines.', <em key="c">Complete control.</em>]}
            />
            <Reveal>
              <p className="body-muted prose">
                Our in-house production capabilities enable us to maintain better control over manufacturing processes,
                customization, finishing and project execution.
              </p>
            </Reveal>
          </div>
          <Stagger as="ol" role="list" className={styles.index} stagger={0.04}>
            {machinery.map((m, i) => (
              <StaggerItem as="li" key={m.name}>
                <a href={`#${slug(m.name)}`} className={styles.indexLink}>
                  <span className="numeral">{String(i + 1).padStart(2, '0')}</span>
                  <span className={styles.indexName}>{m.name}</span>
                  <span className={styles.indexGroup}>{m.group}</span>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {machineGroups.map((group, gi) => {
        const list = machinery.filter((m) => m.group === group)
        return (
          <section
            key={group}
            className={`section ${gi % 2 ? 'theme-wine' : 'theme-charcoal'} ${styles.group}`}
            aria-labelledby={`group-${gi}`}
          >
            <div className="container">
              <header className={styles.groupHead}>
                <Reveal>
                  <p className="eyebrow">
                    {String(gi + 1).padStart(2, '0')} / {String(machineGroups.length).padStart(2, '0')}
                  </p>
                </Reveal>
                <SplitHeading id={`group-${gi}`} className="display display-1" lines={[group]} />
              </header>

              <div className={styles.machines}>
                {list.map((m) => {
                  counter += 1
                  return (
                    <article key={m.name} id={slug(m.name)} className={`${styles.machine} photo-hover`}>
                      <Reveal className={styles.machineImg}>
                        <Photo slot={`machine-${slug(m.name)}`} brief={m.photo.brief} src={m.photo.src} tone={gi % 2 ? 'burgundy' : 'wine'} ratio="4 / 3" sizes={`(min-width: 1024px) ${list.length === 1 ? 55 : list.length === 4 ? 48 : 33}vw, 100vw`} />
                      </Reveal>
                      <Reveal className={styles.machineText} delay={0.1}>
                        <span className={styles.machineNum}>{String(counter).padStart(2, '0')}</span>
                        <h3 className={`display ${styles.machineName}`}>{m.name}</h3>
                        <p className="body-muted">{m.role}</p>
                        <p className={styles.machineTag}>{m.group}</p>
                      </Reveal>
                    </article>
                  )
                })}
              </div>
            </div>
          </section>
        )
      })}

      <ContactCTA lines={['Put our workshop', <em key="w">to work.</em>]} text="Discuss your signage, printing or fabrication requirement with our team." />
    </>
  )
}
