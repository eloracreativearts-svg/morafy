'use client'

import { useActionState, useRef, useState, type FormEvent } from 'react'
import { EMAIL_RE } from '@/lib/cmsRules'
import { loginAction } from '../actions'
import { PasswordInput } from '../PasswordInput'
import styles from '../admin.module.css'

type Errors = { email?: string; password?: string }

const emailError = (v: string) => (!v.trim() ? 'Enter your email.' : !EMAIL_RE.test(v.trim()) ? 'Enter a valid email address, e.g. name@morafy.in.' : undefined)
const passwordError = (v: string) => (!v ? 'Enter your password.' : undefined)

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null)
  // Controlled, so the email stays filled after a failed attempt.
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({})
  const emailRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const next: Errors = { email: emailError(email), password: passwordError(password) }
    setTouched({ email: true, password: true })
    setErrors(next)
    if (next.email || next.password) {
      e.preventDefault() // don't send; show the problems instead
      if (next.email) emailRef.current?.focus()
      else formRef.current?.querySelector<HTMLInputElement>('input[name="password"]')?.focus()
    }
  }

  return (
    <form ref={formRef} action={action} onSubmit={onSubmit} noValidate style={{ display: 'grid', gap: '1rem' }}>
      <div className={`${styles.field} ${errors.email ? styles.fieldInvalid : ''}`}>
        <label className={styles.label} htmlFor="login-email">
          Email
        </label>
        <input
          ref={emailRef}
          id="login-email"
          className={styles.input}
          type="email"
          name="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="off"
          spellCheck={false}
          required
          maxLength={200}
          autoFocus
          value={email}
          placeholder="name@morafy.in"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'login-email-err' : undefined}
          onChange={(e) => {
            setEmail(e.target.value)
            if (touched.email) setErrors((x) => ({ ...x, email: emailError(e.target.value) }))
          }}
          onBlur={() => {
            if (!email) return // don't scold an untouched empty field on blur
            setTouched((t) => ({ ...t, email: true }))
            setErrors((x) => ({ ...x, email: emailError(email) }))
          }}
        />
        {errors.email && (
          <span id="login-email-err" className={styles.fieldError}>
            {errors.email}
          </span>
        )}
      </div>

      <div className={`${styles.field} ${errors.password ? styles.fieldInvalid : ''}`}>
        <label className={styles.label} htmlFor="login-password">
          Password
        </label>
        <PasswordInput
          id="login-password"
          name="password"
          autoComplete="current-password"
          required
          maxLength={200}
          capsWarning
          value={password}
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? 'login-password-err' : undefined}
          onChange={(e) => {
            setPassword(e.target.value)
            if (touched.password) setErrors((x) => ({ ...x, password: passwordError(e.target.value) }))
          }}
        />
        {errors.password && (
          <span id="login-password-err" className={styles.fieldError}>
            {errors.password}
          </span>
        )}
      </div>

      {state && !state.ok && !pending && (
        <p className={styles.loginAlert} role="alert">
          {state.message}
        </p>
      )}
      <button className={styles.btn} type="submit" disabled={pending} aria-busy={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
