import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { ContactCTA } from '@/components/layout/ContactCTA'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { Parallax } from '@/components/motion/Parallax'
import { Photo } from '@/components/ui/Photo'
import { services } from '@/content/site'
import { JsonLd, pageMetadata, servicesJsonLd } from '@/lib/seo'
import styles from './services.module.css'

export const metadata = pageMetadata({
  title: 'Services',
  description:
    'Signage solutions, indoor and retail branding, large-format printing, and fabrication and customization — ACP, LED, acrylic and channel letter signage, flex and vinyl printing, and signage structures.',
  path: '/services',
})

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={servicesJsonLd()} />
      <PageHero
        eyebrow="Services"
        lines={['Every surface,', <em key="o">a brand moment.</em>]}
        lede="We offer a comprehensive range of indoor and outdoor advertising, signage, printing and fabrication solutions to meet diverse business requirements."
        index="(S)"
        photo={{ slot: 'services-bg', brief: 'Illuminated MORAFY signage on a commercial façade at dusk. Wide landscape, subject to the right, calm on the left behind the heading.' }}
      >
        <nav aria-label="Service categories" className={styles.jump}>
          <ul role="list">
            {services.map((s) => (
              <li key={s.slug}>
                <a href={`#${s.slug}`} className={styles.jumpLink}>
                  <span className={styles.jumpNum}>{s.number}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      {services.map((s, idx) => (
        <section
          key={s.slug}
          id={s.slug}
          className={`section ${idx % 2 ? 'theme-ivory-deep' : 'theme-ivory'} ${styles.service}`}
          aria-labelledby={`${s.slug}-title`}
        >
          <div className="container">
            <div className={styles.head}>
              <span className={styles.bigNum} aria-hidden="true">
                {s.number}
              </span>
              <div className={styles.headText}>
                <Reveal>
                  <p className="eyebrow">Category {s.number}</p>
                </Reveal>
                <SplitHeading id={`${s.slug}-title`} className="display display-1" lines={[s.title]} />
              </div>
            </div>

            <Parallax offset={50} className={styles.heroImg} cut>
              <Photo cut={false} slot={`svc-${s.slug}`} brief={s.photo.brief} src={s.photo.src} tone={idx % 2 ? 'wine' : 'burgundy'} sizes="100vw" />
            </Parallax>

            <div className={styles.grid}>
              <div className={styles.desc}>
                <Reveal>
                  <p className={styles.lead}>{s.description}</p>
                </Reveal>
                <Reveal delay={0.1}>
                  <Link href={`/contact?service=${s.slug}#enquiry`} className="btn" data-cursor="Enquire">
                    Enquire about {s.shortTitle.toLowerCase()} <span className="btn-arrow" aria-hidden="true">→</span>
                  </Link>
                </Reveal>
              </div>

              <div>
                <Reveal>
                  <h3 className={styles.subhead}>Available solutions</h3>
                </Reveal>
                <Stagger as="ol" role="list" className={styles.solutions} stagger={0.05}>
                  {s.solutions.map((sol, i) => (
                    <StaggerItem as="li" key={sol} className={styles.solution}>
                      <span className="numeral">{String(i + 1).padStart(2, '0')}</span>
                      <span>{sol}</span>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>

              <div>
                <Reveal>
                  <h3 className={styles.subhead}>Manufacturing &amp; execution</h3>
                </Reveal>
                <Stagger as="ul" role="list" className={styles.caps}>
                  {s.capabilities.map((c) => (
                    <StaggerItem as="li" key={c}>
                      {c}
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </div>

            <div className={styles.details}>
              {s.detailPhotos.map((p, i) => (
                <Reveal key={p.brief} delay={i * 0.1} className={`${styles.detail} photo-hover`}>
                  <Photo slot={`svc-${s.slug}-${i + 1}`} brief={p.brief} src={p.src} ratio={i ? '4 / 5' : '4 / 3'} tone={i ? 'charcoal' : 'wine'} sizes="(min-width: 768px) 50vw, 100vw" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ))}

      <ContactCTA lines={['Tell us what', 'you’re building.']} text="Share your project requirements and we’ll get back to you." cta="Make a project enquiry" />
    </>
  )
}
