'use client'

import { motion } from 'framer-motion'
import type { ElementType, ReactNode } from 'react'

const EASE = [0.16, 1, 0.3, 1] as const

type Props = {
  /** Each entry is rendered as its own masked line — line breaks are art-directed, not automatic. */
  lines: ReactNode[]
  as?: 'h1' | 'h2' | 'h3' | 'p'
  className?: string
  delay?: number
  stagger?: number
  /** Animate on mount (hero) instead of when scrolled into view. */
  immediate?: boolean
  id?: string
}

export function SplitHeading({ lines, as = 'h2', className, delay = 0, stagger = 0.11, immediate = false, id }: Props) {
  const Tag = as as ElementType
  const animateProps = immediate
    ? { animate: 'show' }
    : { whileInView: 'show', viewport: { once: true, amount: 0.4 } }

  return (
    <Tag className={className} id={id}>
      <motion.span style={{ display: 'block' }} initial="hidden" {...animateProps}>
        {lines.map((line, i) => (
          <span key={i} style={{ display: 'block', overflow: 'hidden', paddingBottom: '0.08em', marginBottom: '-0.08em' }}>
            <motion.span
              style={{ display: 'block', willChange: 'transform' }}
              variants={{
                hidden: { y: '110%' },
                show: { y: '0%', transition: { duration: 1.1, ease: EASE, delay: delay + i * stagger } },
              }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  )
}
