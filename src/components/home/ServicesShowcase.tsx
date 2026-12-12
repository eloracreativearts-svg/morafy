'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { services } from '@/content/site'
import { Photo } from '@/components/ui/Photo'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import styles from './ServicesShowcase.module.css'

const EASE = [0.16, 1, 0.3, 1] as const

export function ServicesShowcase() {
  const [active, setActive] = useState(0)
  const current = services[active]

  return (
    <section className={`section theme-wine ${styles.section}`} aria-labelledby="services-title">
      <div className="container">
        <div className={styles.head}>
          <Reveal>
            <p className="eyebrow">02 — Capabilities</p>
          </Reveal>
          <SplitHeading
            id="services-title"
            className="display display-1"
            lines={['Four disciplines.', <em key="o">One standard.</em>]}
          />
          <Reveal delay={0.2}>
            <p className="lede body-muted">
              A comprehensive range of indoor and outdoor advertising, signage, printing and fabrication solutions to
              meet diverse business requirements.
            </p>
          </Reveal>
        </div>

        <div className={styles.layout}>
          {/* Sticky visual — desktop only, swaps with the active discipline */}
          <div className={styles.stage} aria-hidden="true">
            <div className={styles.stageInner}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={current.slug}
                  className={styles.stageImg}
                  initial={{ clipPath: 'inset(0 0 0 100%)', scale: 1.08 }}
                  animate={{ clipPath: 'inset(0 0 0 0%)', scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1, ease: EASE }}
                >
                  <Photo slot={`svc-${current.slug}`} brief={current.photo.brief} src={current.photo.src} tone="burgundy" zoom={false} sizes="40vw" />
                </motion.div>
              </AnimatePresence>
              <span className={styles.stageNum}>{current.number}</span>
            </div>
          </div>

          <ol role="list" className={styles.list}>
            {services.map((s, i) => (
              <li
                key={s.slug}
                className={`${styles.item} photo-hover ${i === active ? styles.isActive : ''}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <div className={styles.mobileImg}>
                  <Photo slot={`svc-${s.slug}`} brief={s.photo.brief} src={s.photo.src} ratio="16 / 10" tone="burgundy" sizes="100vw" />
                </div>
                <div className={styles.itemHead}>
                  <span className={styles.num}>{s.number}</span>
                  <h3 className={`display ${styles.itemTitle}`}>{s.title}</h3>
                </div>
                <div className={styles.itemBody}>
                  <p className="body-muted">{s.summary}</p>
                  <ul role="list" className={styles.solutions}>
                    {s.solutions.map((sol) => (
                      <li key={sol}>{sol}</li>
                    ))}
                  </ul>
                  <Link href={`/services#${s.slug}`} className="link-underline" data-cursor="Explore">
                    Explore {s.shortTitle.toLowerCase()} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
