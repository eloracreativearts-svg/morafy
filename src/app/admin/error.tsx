'use client' // Error boundaries must be Client Components

import { useEffect } from 'react'
import styles from './admin.module.css'

/** Shown instead of a blank screen when an admin page fails to load. */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined
  useEffect(() => {
    console.error(error)
  }, [error])
  return (
    <div className={styles.errorWrap}>
      <div className={styles.errorCard} role="alert">
        <p className={styles.loginKicker}>Admin portal</p>
        <h1 className={styles.loginTitle}>This page couldn’t load</h1>
        <p className={styles.loginSub}>
          The most common cause is that the database can’t be reached. Check MONGODB_URI in Vercel, and that MongoDB
          Atlas allows connections from Vercel (Network Access: 0.0.0.0/0). Then try again.
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.btn} onClick={() => retry()}>
            Try again
          </button>
          <a className={styles.btnGhost} href="/admin/login">
            Back to sign in
          </a>
        </div>
        {digest && <p className={styles.hint} style={{ marginTop: '1.25rem' }}>Reference for the Vercel logs: {digest}</p>}
      </div>
    </div>
  )
}
