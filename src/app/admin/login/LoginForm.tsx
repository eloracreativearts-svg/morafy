'use client'

import { useActionState, useState } from 'react'
import { loginAction } from '../actions'
import styles from '../admin.module.css'

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null)
  // Keep the email after a failed attempt (React resets uncontrolled form fields on submit).
  const [email, setEmail] = useState('')
  return (
    <form action={action} style={{ display: 'grid', gap: '0.875rem' }}>
      <label className={styles.field}>
        <span className={styles.label}>Email</span>
        <input className={styles.input} type="email" name="email" autoComplete="username" required maxLength={200} autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className={styles.field}>
        <span className={styles.label}>Password</span>
        <input className={styles.input} type="password" name="password" autoComplete="current-password" required maxLength={200} />
      </label>
      {state && !state.ok && (
        <p className={styles.msgErr} role="alert" aria-live="assertive">
          {state.message}
        </p>
      )}
      <button className={styles.btn} type="submit" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
