import Link from 'next/link'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { PortfolioGrid } from '@/components/sections/PortfolioGrid'
import styles from './PortfolioPreview.module.css'

export function PortfolioPreview() {
  return (
    <section className={`section theme-ivory ${styles.section}`} aria-labelledby="work-title">
      <div className="container">
        <div className={styles.head}>
          <div className={styles.headText}>
            <Reveal>
              <p className="eyebrow">05 — Our work</p>
            </Reveal>
            <SplitHeading
              id="work-title"
              className="display display-1"
              lines={['Identity,', <em key="m">made physical.</em>]}
            />
          </div>
          <Reveal delay={0.15} className={styles.side}>
            <p className="body-muted">
              Architectural signage, retail branding, illuminated signage, large-format printing, fabrication and
              corporate branding.
            </p>
            <Link href="/our-work" className="link-underline">
              View all work <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
        </div>
        <PortfolioGrid limit={4} />
      </div>
    </section>
  )
}
