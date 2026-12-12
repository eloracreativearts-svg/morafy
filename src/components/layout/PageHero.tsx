import { SplitHeading } from '@/components/motion/SplitHeading'
import { Reveal } from '@/components/motion/Reveal'
import { Photo } from '@/components/ui/Photo'
import type { ReactNode } from 'react'
import styles from './PageHero.module.css'

type Props = {
  eyebrow: string
  lines: ReactNode[]
  lede?: string
  index?: string
  children?: ReactNode
  /** Optional full-bleed background photograph, shown beneath a burgundy overlay. */
  photo?: { brief: string; src?: string; slot?: string }
}

/** Shared burgundy hero for inner pages. */
export function PageHero({ eyebrow, lines, lede, index, children, photo }: Props) {
  return (
    <section className={`theme-burgundy ${styles.hero}`}>
      {photo && (
        <div className={styles.bg}>
          <Photo slot={photo.slot} brief={photo.brief} src={photo.src} tone="wine" zoom={false} cut={false} sizes="100vw" priority label="Background photography required" captionAt="top-right" />
          <div className={styles.bgShade} aria-hidden="true" />
        </div>
      )}
      <div className={styles.lines} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className={`container ${styles.inner}`}>
        <Reveal y={12}>
          <p className="eyebrow">{eyebrow}</p>
        </Reveal>
        <SplitHeading as="h1" immediate className={`display display-1 ${styles.title}`} lines={lines} delay={0.1} />
        <div className={styles.foot}>
          {lede && (
            <Reveal delay={0.4}>
              <p className={`lede body-muted ${styles.lede}`}>{lede}</p>
            </Reveal>
          )}
          {index && (
            <Reveal delay={0.5}>
              <p className={styles.index} aria-hidden="true">
                {index}
              </p>
            </Reveal>
          )}
        </div>
        {children}
      </div>
    </section>
  )
}
