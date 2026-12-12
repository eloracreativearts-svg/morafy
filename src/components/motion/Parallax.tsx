'use client'

import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle } from 'framer-motion'
import { useRef, type ReactNode } from 'react'

/** Subtle vertical parallax. Disabled for reduced-motion users. */
export function Parallax({
  children,
  offset = 60,
  className,
  cut = false,
}: {
  children: ReactNode
  offset?: number
  className?: string
  /** Apply the laser-cut frame to the visible window (use with Photo cut={false} inside). */
  cut?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-offset, offset])
  // How far the photo's bottom edge sits below the visible window; keeps the credit label in view.
  const overhang = useTransform(y, (v) => `${offset + v}px`)

  return (
    <div ref={ref} className={`${className ?? ''} ${cut ? 'laser-cut' : ''}`} style={{ position: 'relative', overflow: 'hidden' }}>
      <motion.div style={{ y, position: 'absolute', inset: `-${offset}px 0`, '--parallax-overhang': overhang } as MotionStyle}>
        {children}
      </motion.div>
    </div>
  )
}
