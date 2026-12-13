import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { mission, vision } from '@/content/site'
import styles from './VisionMission.module.css'

export function VisionMission({ eyebrow = '06 — Purpose' }: { eyebrow?: string }) {
  return (
    <section className={`section theme-wine texture-brushed ${styles.section}`} aria-labelledby="vm-title">
      <div className="container">
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
        </Reveal>
        <h2 id="vm-title" className="sr-only">
          Vision and mission
        </h2>
        <div className={styles.layout}>
          <div className={styles.vision}>
            <Reveal>
              <h3 className={styles.label}>Our vision</h3>
            </Reveal>
            <Reveal delay={0.1}>
              <blockquote className={`display ${styles.quote}`}>
                <span className={styles.mark} aria-hidden="true">
                  “
                </span>
                {vision}
              </blockquote>
            </Reveal>
          </div>
          <div className={styles.mission}>
            <Reveal>
              <h3 className={styles.label}>Our mission</h3>
            </Reveal>
            <Stagger as="ol" role="list" className={styles.list}>
              {mission.map((m, i) => (
                <StaggerItem as="li" key={m} className={styles.item}>
                  <span className="numeral">{String(i + 1).padStart(2, '0')}</span>
                  <span>{m}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  )
}
