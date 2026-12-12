import styles from './Logo.module.css'

/**
 * Typographic MORAFY wordmark. Replace with the official logo artwork (SVG) when supplied.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={`${styles.logo} ${className ?? ''}`}>
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect x="0.75" y="0.75" width="30.5" height="30.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 24V8l9 10 9-10v16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" />
      </svg>
      <span className={styles.word}>MORAFY</span>
    </span>
  )
}
