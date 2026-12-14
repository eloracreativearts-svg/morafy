import { markPath, markViewBox, wordPath, wordViewBox } from './logoPaths'
import styles from './Logo.module.css'

/**
 * Official MORAFY logo: mark, wordmark and the "PVT. LTD." line set between two
 * rules, as on the company's own artwork. Colours follow `currentColor` / CSS variables.
 */
export function Logo({ className, size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
  return (
    <span className={`${styles.logo} ${styles[size]} ${className ?? ''}`} role="img" aria-label="MORAFY Pvt. Ltd.">
      <svg className={styles.mark} viewBox={markViewBox} aria-hidden="true" focusable="false">
        <path fill="currentColor" fillRule="evenodd" d={markPath} />
      </svg>
      <span className={styles.lockup} aria-hidden="true">
        <svg className={styles.word} viewBox={wordViewBox} focusable="false">
          <path fill="currentColor" fillRule="evenodd" d={wordPath} />
        </svg>
        <span className={styles.suffix}>
          <span className={styles.rule} />
          <span className={styles.suffixText}>Pvt. Ltd.</span>
          <span className={styles.rule} />
        </span>
      </span>
    </span>
  )
}
