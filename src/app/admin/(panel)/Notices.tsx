import styles from '../admin.module.css'
import { DEMO } from './data'

export function Notices({ error, customized, sampleNote = true }: { error: string | null; customized: boolean; sampleNote?: boolean }) {
  return (
    <>
      {error && <p className={styles.notice}>{error}</p>}
      {!customized && DEMO && sampleNote && (
        <p className={styles.notice}>
          The website is showing demo content tagged “Sample” for this section. When you save here, your real content replaces it.
        </p>
      )}
    </>
  )
}
