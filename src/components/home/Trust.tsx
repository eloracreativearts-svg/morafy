import Image from 'next/image'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { getContent } from '@/lib/server/cms'
import styles from './Trust.module.css'

const LOGO_SLOTS = 6

/**
 * Quiet trust signals. Until MORAFY supplies verified material, every slot renders
 * as a clearly labelled placeholder; nothing here is invented.
 */
export async function Trust() {
  const { trust } = await getContent()
  const testimonial = trust.testimonials[0]
  return (
    <section className={`section theme-ivory texture-grain ${styles.section}`} aria-labelledby="trust-title">
      <div className="container">
        <div className={styles.head}>
          <Reveal>
            <p className="eyebrow">Trusted by</p>
          </Reveal>
          <h2 id="trust-title" className="sr-only">
            Clients and results
          </h2>
          {trust.isSample ? (
            <Reveal delay={0.05}>
              <p className={styles.note}>
                Sample content for presentation <span className="sample-tag">Sample</span>
              </p>
            </Reveal>
          ) : (
            trust.clientLogos.length === 0 && (
              <Reveal delay={0.05}>
                <p className={styles.note}>Placeholder section — client logos, a testimonial and figures to be supplied by MORAFY.</p>
              </Reveal>
            )
          )}
        </div>

        <Stagger as="ul" className={styles.logos} role="list">
          {trust.clientMarks.length > 0
            ? trust.clientMarks.map((m) => (
                <StaggerItem as="li" key={m} className={`${styles.logo} ${styles.mark2}`}>
                  <span>{m}</span>
                </StaggerItem>
              ))
            : (trust.clientLogos.length ? trust.clientLogos : Array.from({ length: LOGO_SLOTS }, () => null)).map((logo, i) => (
            <StaggerItem as="li" key={logo?.name ?? i} className={`${styles.logo} ${logo ? '' : 'placeholder-slot'}`}>
              {logo ? (
                <Image src={logo.src} alt={logo.name} fill sizes="200px" className={styles.logoImg} />
              ) : (
                <span>Client logo</span>
              )}
            </StaggerItem>
          ))}
        </Stagger>

        <div className={styles.lower}>
          <Reveal className={styles.quoteWrap}>
            <figure className={`${styles.quote} ${testimonial ? '' : styles.empty}`}>
              <span className={styles.mark} aria-hidden="true">
                “
              </span>
              <blockquote>
                <p>{testimonial ? testimonial.quote : 'A genuine client testimonial will appear here once supplied and approved by the client.'}</p>
              </blockquote>
              <figcaption>{testimonial ? `${testimonial.name}, ${testimonial.role}` : 'Client name, company — to be supplied'}</figcaption>
            </figure>
          </Reveal>

          <dl className={styles.stats}>
            {trust.stats.map((s) => (
              <Reveal key={s.label} className={styles.stat}>
                <dt>{s.label}</dt>
                <dd className={s.value ? '' : styles.statEmpty}>{s.value ?? '—'}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
