import { SplitHeading } from '@/components/motion/SplitHeading'
import { Reveal } from '@/components/motion/Reveal'
import type { ReactNode } from 'react'
import styles from './PageHero.module.css'

type Props = {
  eyebrow: string
  lines: ReactNode[]
  lede?: string
  index?: string
  children?: ReactNode
}

/** Shared burgundy hero for inner pages. */
export function PageHero({ eyebrow, lines, lede, index, children }: Props) {
  return (
    <section className={`theme-burgundy ${styles.hero}`}>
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
