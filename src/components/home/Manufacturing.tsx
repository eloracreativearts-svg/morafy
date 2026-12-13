import Link from 'next/link'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { Photo } from '@/components/ui/Photo'
import { manufacturingPoints } from '@/content/site'
import styles from './Manufacturing.module.css'

const shots = [
  { cls: 'a', caption: 'Industrial printing', brief: 'Large-format print emerging from a MORAFY printer, close and atmospheric.' },
  { cls: 'b', caption: 'CNC routing', brief: 'CNC router spindle cutting a sheet, chips in motion.' },
  { cls: 'c', caption: 'Laser cutting', brief: 'Laser cutting acrylic, glowing beam detail.' },
  { cls: 'd', caption: 'Acrylic fabrication', brief: 'Hands assembling acrylic letters on a workbench.' },
  { cls: 'e', caption: 'Signage production', brief: 'Signage elements in production, wide workshop shot.' },
  { cls: 'f', caption: 'Skilled craftsmanship', brief: 'Portrait of a MORAFY craftsperson at work, natural light.' },
] as const

export function Manufacturing() {
  return (
    <section className={`section theme-ivory texture-grain ${styles.section}`} aria-labelledby="mfg-title">
      <div className="container">
        <div className={styles.head}>
          <Reveal>
            <p className="eyebrow">03 — Manufacturing excellence</p>
          </Reveal>
          <SplitHeading
            id="mfg-title"
            className={`display display-1 ${styles.title}`}
            lines={['Built with precision.', <em key="d">Delivered with confidence.</em>]}
          />
          <Reveal delay={0.15} className={styles.lede}>
            <p className="lede body-muted">
              Our in-house production capabilities enable us to maintain better control over manufacturing processes,
              customization, finishing and project execution.
            </p>
          </Reveal>
        </div>

        <div className={styles.mosaic}>
          {shots.map((s, i) => (
            <Reveal key={s.cls} className={`${styles.tile} ${styles[s.cls]} photo-hover`} delay={(i % 3) * 0.08} amount={0.15}>
              <figure>
                <div className={styles.imgWrap}>
                  <Photo slot={`mfg-${i + 1}`} brief={s.brief} tone={i % 2 ? 'wine' : 'charcoal'} sizes="(min-width: 1024px) 33vw, 100vw" />
                </div>
                <figcaption className={styles.caption}>
                  <span className="numeral">{String(i + 1).padStart(2, '0')}</span>
                  {s.caption}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <Stagger as="ol" className={styles.points} role="list">
          {manufacturingPoints.map((p, i) => (
            <StaggerItem as="li" key={p.title} className={styles.point}>
              <span className="numeral">{String(i + 1).padStart(2, '0')}</span>
              <h3 className={styles.pointTitle}>{p.title}</h3>
              <p className="body-muted">{p.body}</p>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className={styles.more}>
          <Link href="/infrastructure" className="btn btn-ghost-dark">
            View our infrastructure <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
