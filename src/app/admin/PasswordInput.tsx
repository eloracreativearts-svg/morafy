'use client'

import { useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from 'react'
import styles from './admin.module.css'

/** Password field with a show/hide "eye" button and an optional Caps Lock warning. */
export function PasswordInput({
  capsWarning = false,
  className,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { capsWarning?: boolean }) {
  const [shown, setShown] = useState(false)
  const [caps, setCaps] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  const checkCaps = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.('CapsLock') ?? false)
  const toggle = () => {
    const el = ref.current
    const start = el?.selectionStart ?? null
    const end = el?.selectionEnd ?? null
    setShown((v) => !v)
    // Keep the cursor where it was after switching the input type.
    requestAnimationFrame(() => {
      if (!el) return
      el.focus()
      if (start != null && end != null) el.setSelectionRange(start, end)
    })
  }
  const capsId = props.id ? `${props.id}-caps` : undefined
  return (
    <>
      <span className={styles.pwWrap}>
        <input
          {...props}
          ref={ref}
          type={shown ? 'text' : 'password'}
          className={`${className ?? styles.input} ${styles.pwInput}`}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          onKeyUp={(e) => (checkCaps(e), props.onKeyUp?.(e))}
          onKeyDown={(e) => (checkCaps(e), props.onKeyDown?.(e))}
          onBlur={(e) => (setCaps(false), props.onBlur?.(e))}
          aria-describedby={[props['aria-describedby'], capsWarning && caps ? capsId : undefined].filter(Boolean).join(' ') || undefined}
        />
        <button
          type="button"
          className={styles.pwToggle}
          onClick={toggle}
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
          title={shown ? 'Hide password' : 'Show password'}
        >
          {shown ? (
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3l18 18" />
              <path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c5.5 0 9.5 5 10 7-.2.9-1.1 2.5-2.6 4M6.2 6.7C4 8.1 2.4 10.4 2 12c.5 2 4.5 7 10 7 1.7 0 3.2-.5 4.5-1.2" />
              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12c.5-2 4.5-7 10-7s9.5 5 10 7c-.5 2-4.5 7-10 7S2.5 14 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </span>
      {capsWarning && caps && (
        <span id={capsId} className={styles.capsWarn} role="status">
          Caps Lock is on
        </span>
      )}
    </>
  )
}
