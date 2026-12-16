import styles from '../admin.module.css'
import { DEMO } from './data'

export function Notices({ error, customized, sampleNote = true }: { error: string | null; customized: boolean; sampleNote?: boolean }) {
  return (
    <>
      {error && <p className={styles.notice}>{error}</p>}
      {!customized && DEMO && sampleNote && (
        <p className={styles.notice}>
          Items tagged Sample are examples. Your own content replaces them when you save.
        </p>
      )}
    </>
  )
}
