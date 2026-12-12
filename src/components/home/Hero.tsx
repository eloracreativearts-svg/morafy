'use client'

import Link from 'next/link'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { Magnetic } from '@/components/motion/Magnetic'
import { Photo } from '@/components/ui/Photo'
import { company } from '@/content/site'
import styles from './Hero.module.css'

const EASE = [0.16, 1, 0.3, 1] as const

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['0%', '18%'])
  const textY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['0%', '-12%'])

  return (
    <section ref={ref} className={`theme-burgundy ${styles.hero}`} aria-labelledby="hero-title">
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <motion.span
            key={i}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1.6, ease: EASE, delay: 0.1 + i * 0.08 }}
          />
        ))}
      </div>

      <motion.div
        className={styles.media}
        style={{ y: imgY }}
        initial={{ clipPath: 'inset(100% 0 0 0)' }}
        animate={{ clipPath: 'inset(0% 0 0 0)' }}
        transition={{ duration: 1.5, ease: EASE, delay: 0.2 }}
      >
        <motion.div
          className={styles.mediaInner}
          initial={{ scale: 1.18 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.2, ease: EASE, delay: 0.2 }}
        >
          <Photo
            slot="hero"
            brief="Dramatic architectural signage installation by MORAFY: an illuminated commercial façade at dusk. Wide cinematic landscape, keep the subject central for the crop."
            tone="burgundy"
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            zoom={false}
            label="Hero photography / film required"
          />
        </motion.div>
        <div className={styles.mediaShade} aria-hidden="true" />
      </motion.div>

      <motion.div className={`container ${styles.content}`} style={{ y: textY }}>
        <motion.p
          className={`eyebrow ${styles.eyebrow}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
        >
          Signage · Visual Branding · Printing · Fabrication
        </motion.p>

        <SplitHeading
          id="hero-title"
          as="h1"
          immediate
          delay={0.35}
          stagger={0.13}
          className={`display display-hero ${styles.title}`}
          lines={[
            'Crafting',
            <span key="b" className={styles.indent}>
              <em>brand identities</em>
            </span>,
            'into reality.',
          ]}
        />

        <div className={styles.lower}>
          <motion.p
            className={`lede ${styles.copy}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.95 }}
          >
            From architectural signage to complete visual branding, we transform ideas into impactful physical
            experiences through precision, creativity and craftsmanship.
          </motion.p>
          <motion.div
            className={styles.ctas}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 1.1 }}
          >
            <Magnetic>
              <Link href="/services" className="btn btn-light">
                Explore our capabilities <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/contact" className="btn btn-ghost-light">
                Discuss your project
              </Link>
            </Magnetic>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className={styles.scroll}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        aria-hidden="true"
      >
        <span className={styles.scrollLabel}>Scroll</span>
        <span className={styles.scrollLine} />
      </motion.div>

      <p className={styles.vertical} aria-hidden="true">
        {company.location.display}
      </p>
    </section>
  )
}
