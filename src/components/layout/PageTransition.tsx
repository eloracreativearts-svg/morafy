'use client'

import { motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'

let firstRenderDone = false

/**
 * Route transition used by app/template.tsx. The burgundy curtain only plays on
 * client-side navigations — never on the initial page load — so it can't delay
 * first paint or hide content from users without JavaScript.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  // Only true on the client after the first page has hydrated (never during SSR/prerender).
  const [animate] = useState(() => typeof window !== 'undefined' && firstRenderDone)
  useEffect(() => {
    firstRenderDone = true
  }, [])

  return (
    <>
      {animate && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 200,
            background: 'var(--c-wine)',
            transformOrigin: 'top',
            pointerEvents: 'none',
          }}
        />
      )}
      {children}
    </>
  )
}
