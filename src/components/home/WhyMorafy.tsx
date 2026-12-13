import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { whyMorafy } from '@/content/site'
import styles from './WhyMorafy.module.css'

export function WhyMorafy() {
  return (
    <section className={`section theme-burgundy texture-brushed ${styles.section}`} aria-labelledby="why-title">
      <div className={`container ${styles.layout}`}>
        <div className={styles.aside}>
          <Reveal>
            <p className="eyebrow">04 — Why MORAFY</p>
          </Reveal>
          <SplitHeading
            id="why-title"
            className="display display-1"
            lines={['Six reasons', 'brands build', <em key="w">with us.</em>]}
          />
          <Reveal delay={0.2}>
            <p className="body-muted prose">
              Quality workmanship, consistent execution, timely delivery and dependable project coordination — supported
              by our production infrastructure, modern machinery and skilled workforce.
            </p>
          </Reveal>
        </div>

        <Stagger as="ol" className={styles.list} role="list" stagger={0.1}>
          {whyMorafy.map((w, i) => (
            <StaggerItem as="li" key={w.title} className={styles.row}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={`display ${styles.rowTitle}`}>{w.title}</h3>
              <p className={`body-muted ${styles.rowBody}`}>{w.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
