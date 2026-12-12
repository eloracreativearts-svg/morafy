'use client'

import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

/**
 * A quiet follower ring for desktop pointers. The native cursor is never hidden.
 * It grows over elements marked with [data-cursor] and shows their label (e.g. "View").
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState<string | null>(null)
  const [active, setActive] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 })
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 })

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine) and (hover: hover)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setEnabled(fine.matches && !calm.matches)
    update()
    fine.addEventListener('change', update)
    calm.addEventListener('change', update)
    return () => {
      fine.removeEventListener('change', update)
      calm.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]')
      setActive(Boolean(target))
      setLabel(target?.dataset.cursor || null)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [enabled, x, y])

  if (!enabled) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: sx,
        y: sy,
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 999,
        pointerEvents: 'none',
        translateX: '-50%',
        translateY: '-50%',
      }}
    >
      <motion.div
        animate={{ width: active ? 88 : 10, height: active ? 88 : 10, opacity: active ? 1 : 0.6 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        style={{
          borderRadius: '50%',
          background: active ? 'rgba(42, 11, 23, 0.88)' : 'var(--c-accent)',
          color: 'var(--c-ivory)',
          display: 'grid',
          placeItems: 'center',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          backdropFilter: active ? 'blur(2px)' : undefined,
        }}
      >
        {active && label ? label : null}
      </motion.div>
    </motion.div>
  )
}
