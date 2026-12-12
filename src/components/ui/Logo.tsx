import { markPath, markViewBox, wordPath, wordViewBox } from './logoPaths'
import styles from './Logo.module.css'

/** Official MORAFY logo (mark + wordmark). Colours follow `currentColor` / CSS variables. */
export function Logo({ className, size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
  return (
    <span className={`${styles.logo} ${styles[size]} ${className ?? ''}`}>
      <svg className={styles.mark} viewBox={markViewBox} aria-hidden="true" focusable="false">
        <path fill="currentColor" fillRule="evenodd" d={markPath} />
      </svg>
      <svg className={styles.word} viewBox={wordViewBox} role="img" aria-label="MORAFY">
        <path fill="currentColor" fillRule="evenodd" d={wordPath} />
      </svg>
    </span>
  )
}
