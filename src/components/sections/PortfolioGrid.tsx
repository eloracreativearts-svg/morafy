'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { portfolioCategories } from '@/content/site'
import { useContent } from '@/content/ContentProvider'
import { Photo } from '@/components/ui/Photo'
import styles from './PortfolioGrid.module.css'

const EASE = [0.16, 1, 0.3, 1] as const

export function PortfolioGrid({ filterable = false, limit }: { filterable?: boolean; limit?: number }) {
  const { portfolio } = useContent()
  const [filter, setFilter] = useState<string>('All')
  const items = useMemo(() => {
    const list = filter === 'All' ? portfolio : portfolio.filter((p) => p.category === filter)
    return limit ? list.slice(0, limit) : list
  }, [filter, limit, portfolio])

  return (
    <div>
      {filterable && (
        <div className={styles.filters} role="group" aria-label="Filter projects by category">
          {['All', ...portfolioCategories].map((c) => (
            <button
              key={c}
              type="button"
              className={`${styles.filter} ${filter === c ? styles.on : ''}`}
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        Showing {items.length} {items.length === 1 ? 'item' : 'items'}
        {filter !== 'All' ? ` in ${filter}` : ''}
      </p>

      <motion.ul role="list" className={styles.grid} layout>
        <AnimatePresence mode="popLayout">
          {items.map((p, i) => (
            <motion.li
              layout
              key={`${p.category}-${p.photo.brief}`}
              className={`${styles.item} ${styles[p.layout]} photo-hover`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.8, ease: EASE, delay: (i % 3) * 0.06 }}
              data-cursor="Soon"
            >
              <figure className={styles.figure}>
                <div className={styles.img}>
                  <Photo
                    slot={`work-${portfolio.indexOf(p) + 1}`}
                    brief={p.photo.brief}
                    src={p.photo.src}
                    tone={i % 3 === 0 ? 'burgundy' : i % 3 === 1 ? 'wine' : 'charcoal'}
                    label="Project photography required"
                    sizes="(min-width: 1024px) 50vw, 100vw"
                  />
                </div>
                <figcaption className={styles.caption}>
                  <span className={styles.cat}>{p.category}</span>
                  <span className={styles.title}>
                    {p.title ?? 'Verified project details to be added'}
                    {p.isSample && <span className="sample-tag">Sample</span>}
                  </span>
                  {p.location && <span className={styles.loc}>{p.location}</span>}
                </figcaption>
              </figure>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  )
}
