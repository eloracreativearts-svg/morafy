import Link from 'next/link'
import { ENQUIRY_HREF } from '@/lib/enquiryLink'
import type { ReactNode } from 'react'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { Reveal } from '@/components/motion/Reveal'
import { Magnetic } from '@/components/motion/Magnetic'
import styles from './ContactCTA.module.css'

type Props = {
  lines?: ReactNode[]
  text?: string
  cta?: string
}

export function ContactCTA({
  lines = ['Have a branding', 'project in mind?'],
  text = 'Let’s create something distinctive together.',
  cta = 'Start your project',
}: Props) {
  return (
    <section className={`theme-burgundy texture-brushed ${styles.cta}`} aria-labelledby="cta-heading">
      <div className={styles.glow} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <Reveal>
          <p className="eyebrow">Start a conversation</p>
        </Reveal>
        <SplitHeading id="cta-heading" as="h2" className={`display display-1 ${styles.title}`} lines={lines} />
        <div className={styles.row}>
          <Reveal delay={0.2}>
            <p className={`lede body-muted ${styles.text}`}>{text}</p>
          </Reveal>
          <Reveal delay={0.3}>
            <Magnetic strength={0.3}>
              <Link href={ENQUIRY_HREF} className={`btn btn-light ${styles.button}`} data-cursor="Begin">
                {cta} <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </Magnetic>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
