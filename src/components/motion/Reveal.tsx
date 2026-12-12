'use client'

import { motion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

const EASE = [0.16, 1, 0.3, 1] as const

type RevealProps = {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'li' | 'section' | 'article' | 'header' | 'figure' | 'p' | 'span'
  amount?: number
}

/** Fades and lifts content into view once. Respects reduced motion via MotionConfig. */
export function Reveal({ children, delay = 0, y = 28, className, as = 'div', amount = 0.25 }: RevealProps) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </Tag>
  )
}

const container: Variants = {
  hidden: {},
  show: (stagger: number = 0.08) => ({ transition: { staggerChildren: stagger } }),
}

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
}

type StaggerProps = {
  children: ReactNode
  className?: string
  stagger?: number
  as?: 'div' | 'ul' | 'ol' | 'dl'
  role?: string
}

/** Sequentially reveals direct children that use `staggerItem` variants. */
export function Stagger({ children, className, stagger = 0.08, as = 'div', role }: StaggerProps) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      role={role}
      variants={container}
      custom={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
    >
      {children}
    </Tag>
  )
}

export function StaggerItem({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  as?: 'div' | 'li' | 'article'
}) {
  const Tag = motion[as]
  return (
    <Tag className={className} variants={staggerItem}>
      {children}
    </Tag>
  )
}
