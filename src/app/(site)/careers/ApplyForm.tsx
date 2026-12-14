'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { APPLICATION_MAX, CV_EXTENSIONS, cvError, validateApplication, type Application, type ApplicationErrors } from '@/lib/application'
import styles from '../contact/contact.module.css'

type Status = 'idle' | 'submitting' | 'success' | 'error'
const EMPTY: Application = { name: '', email: '', phone: '', position: '', experience: '', location: '', message: '' }

const fields: { name: keyof Application; label: string; type?: string; autoComplete?: string; required: boolean }[] = [
  { name: 'name', label: 'Full name', autoComplete: 'name', required: true },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', required: true },
  { name: 'location', label: 'Current city', autoComplete: 'address-level2', required: false },
  { name: 'experience', label: 'Experience (years)', required: false },
]

export function ApplyForm({ positions }: { positions: string[] }) {
  const [values, setValues] = useState<Application>(EMPTY)
  const [cv, setCv] = useState<File | null>(null)
  const [errors, setErrors] = useState<ApplicationErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const summaryRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)

  // Preselect the role when arriving from "Apply for this role".
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('position')
    if (p && positions.includes(p)) setValues((v) => ({ ...v, position: p }))
  }, [positions])

  const cvMeta = cv ? { name: cv.name, size: cv.size, type: cv.type } : null
  const [submitted, setSubmitted] = useState(false)
  // After the first submit, errors update as the user corrects each field.
  const update = (k: keyof Application, v: string) => {
    const next = { ...values, [k]: v }
    setValues(next)
    if (submitted) setErrors(validateApplication(next, cvMeta, positions).errors)
  }
  const pickCv = (file: File | null) => {
    setCv(file)
    // Check the file straight away rather than waiting for Submit.
    setErrors((e) => ({ ...e, cv: file || submitted ? (cvError(file) ?? undefined) : undefined }))
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const { errors: errs } = validateApplication(values, cvMeta, positions)
    setSubmitted(true)
    setErrors(errs)
    if (Object.keys(errs).length) {
      setStatus('error')
      setMessage('Please correct the highlighted fields.')
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    setStatus('submitting')
    const body = new FormData()
    Object.entries(values).forEach(([k, v]) => body.append(k, v))
    body.append('cv', cv as File)
    body.append('website', honeypot)
    try {
      const res = await fetch('/api/careers', { method: 'POST', body })
      const json = await res.json().catch(() => ({}))
      if (res.status === 413) {
        setErrors({ cv: 'This file is too large to upload. Please attach a CV of 4 MB or smaller.' })
        setStatus('error')
        setMessage('Please correct the highlighted fields.')
        requestAnimationFrame(() => summaryRef.current?.focus())
        return
      }
      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors)
        setStatus('error')
        setMessage(json.message || 'Something went wrong. Please try again.')
        requestAnimationFrame(() => summaryRef.current?.focus())
        return
      }
      setStatus('success')
      requestAnimationFrame(() => successRef.current?.focus())
    } catch {
      setStatus('error')
      setMessage('We couldn’t reach our server. Please check your connection and try again; your details are still here.')
      requestAnimationFrame(() => summaryRef.current?.focus())
    }
  }

  const errorList = Object.entries(errors).filter(([, v]) => v) as [string, string][]

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === 'success' ? (
        <motion.div key="ok" ref={successRef} tabIndex={-1} role="status" className={styles.success} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="eyebrow">Application received</p>
          <h3 className="display display-2">
            Thank you, <em style={{ color: 'var(--c-accent)' }}>{values.name.split(' ')[0]}.</em>
          </h3>
          <p className="body-muted">
            Your application for <strong>{values.position}</strong> is with our team. If your profile matches, we’ll contact you at {values.email}.
          </p>
        </motion.div>
      ) : (
        <motion.form key="form" className={styles.form} onSubmit={onSubmit} noValidate>
          <div ref={summaryRef} tabIndex={-1} className={styles.summaryWrap} aria-live="assertive">
            {status === 'error' && (
              <div className={styles.summary} role="alert">
                <p className={styles.summaryTitle}>{message}</p>
                {errorList.length > 0 && (
                  <ul>
                    {errorList.map(([k, v]) => (
                      <li key={k}>
                        <a href={`#a-${k}`}>{v}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className={`${styles.field} ${errors.position ? styles.invalid : ''}`}>
            <label htmlFor="a-position" className={styles.label}>
              Position<span aria-hidden="true"> *</span>
            </label>
            <div className={styles.selectWrap}>
              <select
                id="a-position"
                className={styles.input}
                value={values.position}
                onChange={(e) => update('position', e.target.value)}
                aria-invalid={Boolean(errors.position)}
                aria-describedby={errors.position ? 'ae-position' : undefined}
                required
              >
                <option value="" disabled>
                  Select a position
                </option>
                {positions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            {errors.position && (
              <p id="ae-position" className={styles.error}>
                {errors.position}
              </p>
            )}
          </div>

          <div className={styles.row}>
            {fields.map((f) => (
              <div key={f.name} className={`${styles.field} ${errors[f.name] ? styles.invalid : ''}`}>
                <label htmlFor={`a-${f.name}`} className={styles.label}>
                  {f.label}
                  {f.required ? <span aria-hidden="true"> *</span> : <span className={styles.optional}> (optional)</span>}
                </label>
                <input
                  id={`a-${f.name}`}
                  type={f.type ?? 'text'}
                  autoComplete={f.autoComplete}
                  required={f.required}
                  aria-invalid={Boolean(errors[f.name])}
                  aria-describedby={errors[f.name] ? `ae-${f.name}` : undefined}
                  value={values[f.name]}
                  maxLength={APPLICATION_MAX[f.name]}
                  inputMode={f.type === 'tel' ? 'tel' : undefined}
                  onChange={(e) => update(f.name, e.target.value)}
                  className={styles.input}
                />
                {errors[f.name] && (
                  <p id={`ae-${f.name}`} className={styles.error}>
                    {errors[f.name]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className={`${styles.field} ${errors.cv ? styles.invalid : ''}`}>
            <label htmlFor="a-cv" className={styles.label}>
              CV / résumé<span aria-hidden="true"> *</span>
            </label>
            <input
              id="a-cv"
              type="file"
              accept={CV_EXTENSIONS.join(',')}
              onChange={(e) => pickCv(e.target.files?.[0] ?? null)}
              aria-invalid={Boolean(errors.cv)}
              aria-describedby={`a-cv-hint${errors.cv ? ' ae-cv' : ''}`}
              className={`${styles.input} ${styles.file ?? ''}`}
            />
            <p id="a-cv-hint" className={styles.hint}>
              PDF, DOC or DOCX, up to 4 MB.
            </p>
            {errors.cv && (
              <p id="ae-cv" className={styles.error}>
                {errors.cv}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="a-message" className={styles.label}>
              Cover note<span className={styles.optional}> (optional)</span>
            </label>
            <textarea id="a-message" rows={4} maxLength={APPLICATION_MAX.message} value={values.message} onChange={(e) => update('message', e.target.value)} className={`${styles.input} ${styles.textarea}`} />
          </div>

          <div aria-hidden="true" className={styles.hp}>
            <label htmlFor="a-website">Website</label>
            <input id="a-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </div>

          <div className={styles.submitRow}>
            <p className={styles.hint}>Fields marked * are required.</p>
            <button type="submit" className="btn" disabled={status === 'submitting'} aria-busy={status === 'submitting'}>
              {status === 'submitting' ? 'Sending…' : 'Submit application'}
              <span className="btn-arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
