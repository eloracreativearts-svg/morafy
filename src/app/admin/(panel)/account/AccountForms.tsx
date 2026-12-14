'use client'

import { useActionState } from 'react'
import { changePasswordAction } from '../../actions'
import styles from '../../admin.module.css'

function Msg({ state }: { state: { ok: boolean; message?: string } | null }) {
  if (!state?.message) return null
  return (
    <p className={state.ok ? styles.msgOk : styles.msgErr} role="status">
      {state.message}
    </p>
  )
}

export function AccountForms() {
  const [pw, pwAction, pwPending] = useActionState(changePasswordAction, null)
  return (
    <>
      <form action={pwAction} className={styles.card}>
        <h2 className={styles.cardTitle} style={{ marginBottom: '1rem' }}>
          Change your password
        </h2>
        <div className={styles.fields}>
          <label className={styles.field}>
            <span className={styles.label}>Current password</span>
            <input className={styles.input} type="password" name="current" autoComplete="current-password" required />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>New password (10+ characters)</span>
            <input className={styles.input} type="password" name="next" autoComplete="new-password" minLength={10} required />
          </label>
        </div>
        <div className={styles.actions} style={{ marginTop: '1rem' }}>
          <button className={styles.btn} disabled={pwPending}>
            {pwPending ? 'Saving…' : 'Change password'}
          </button>
          <Msg state={pw} />
        </div>
      </form>
    </>
  )
}
