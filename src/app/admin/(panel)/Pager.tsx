import Link from 'next/link'
import styles from '../admin.module.css'

/** Page numbers with gaps, e.g. 1 … 4 5 6 … 12. */
export function pageList(page: number, pages: number): (number | '…')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  const out: (number | '…')[] = [1]
  const from = Math.max(2, page - 1)
  const to = Math.min(pages - 1, page + 1)
  if (from > 2) out.push('…')
  for (let i = from; i <= to; i++) out.push(i)
  if (to < pages - 1) out.push('…')
  out.push(pages)
  return out
}

export const rangeText = (start: number, size: number, total: number) =>
  total ? `Showing ${start + 1} to ${Math.min(start + size, total)} of ${total}` : 'Showing 0 of 0'

/** Link-based pager for server-rendered lists (the inboxes). */
export function PagerLinks({ page, pages, total, size, href, label }: { page: number; pages: number; total: number; size: number; href: (p: number) => string; label: string }) {
  if (total <= size) return null
  return (
    <nav className={styles.tPager} aria-label={label}>
      <span className={styles.tRange}>{rangeText((page - 1) * size, size, total)}</span>
      <div className={styles.tPages}>
        {page > 1 ? (
          <Link className={styles.btnSmall} href={href(page - 1)} aria-label="Previous page">
            ‹ Prev
          </Link>
        ) : (
          <span className={`${styles.btnSmall} ${styles.tOff}`} aria-hidden="true">
            ‹ Prev
          </span>
        )}
        {pageList(page, pages).map((p, i) =>
          p === '…' ? (
            <span key={`gap${i}`} className={styles.tGap} aria-hidden="true">
              …
            </span>
          ) : (
            <Link key={p} className={`${styles.btnSmall} ${p === page ? styles.tPageOn : ''}`} href={href(p)} aria-current={p === page ? 'page' : undefined} aria-label={`Page ${p}`}>
              {p}
            </Link>
          ),
        )}
        {page < pages ? (
          <Link className={styles.btnSmall} href={href(page + 1)} aria-label="Next page">
            Next ›
          </Link>
        ) : (
          <span className={`${styles.btnSmall} ${styles.tOff}`} aria-hidden="true">
            Next ›
          </span>
        )}
      </div>
    </nav>
  )
}
