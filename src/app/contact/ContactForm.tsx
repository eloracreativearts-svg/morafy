'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useSearchParams } from 'next/navigation'
import { useRef, useState, type FormEvent } from 'react'
import { enquiryServices, services } from '@/content/site'
import { validateEnquiry, type Enquiry, type EnquiryErrors } from '@/lib/enquiry'
import styles from './contact.module.css'

type Status = 'idle' | 'submitting' | 'success' | 'error'

const fields: { name: keyof Enquiry; label: string; type?: string; autoComplete?: string; required: boolean; hint?: string }[] = [
  { name: 'name', label: 'Name', autoComplete: 'name', required: true },
  { name: 'company', label: 'Company name', autoComplete: 'organization', required: false },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', required: true },
]

export function ContactForm() {
  const params = useSearchParams()
  const preset = services.find((s) => s.slug === params.get('service'))?.title ?? ''
  const [values, setValues] = useState<Enquiry>({ name: '', company: '', email: '', phone: '', service: preset, details: '' })
  const [errors, setErrors] = useState<EnquiryErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Enquiry, boolean>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const summaryRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)

  const update = (name: keyof Enquiry, value: string) => {
    const next = { ...values, [name]: value }
    setValues(next)
    if (touched[name]) setErrors(validateEnquiry(next).errors)
  }

  const blur = (name: keyof Enquiry) => {
    setTouched((t) => ({ ...t, [name]: true }))
    setErrors((e) => ({ ...e, [name]: validateEnquiry(values).errors[name] }))
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const { errors: errs } = validateEnquiry(values)
    setTouched({ name: true, company: true, email: true, phone: true, service: true, details: true })
    setErrors(errs)
    if (Object.keys(errs).length) {
      setStatus('error')
      setMessage('Please correct the highlighted fields.')
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }

    setStatus('submitting')
    setMessage('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, website: honeypot }),
      })
      const json = await res.json().catch(() => ({}))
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
      setMessage('We couldn’t reach the server. Please check your connection and try again.')
      requestAnimationFrame(() => summaryRef.current?.focus())
    }
  }

  const errorList = Object.entries(errors).filter(([, v]) => v) as [keyof Enquiry, string][]

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === 'success' ? (
        <motion.div
          key="success"
          ref={successRef}
          tabIndex={-1}
          className={styles.success}
          role="status"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className={styles.successMark} aria-hidden="true">
            <svg viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="23" fill="none" stroke="currentColor" strokeWidth="1" />
              <path d="M15 24.5l6 6 12-13" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
          <h2 className="display display-3">Thank you, {values.name.split(' ')[0]}.</h2>
          <p className="body-muted">
            Your enquiry about <strong>{values.service.toLowerCase()}</strong> has been received. Our team will review
            your requirements and get back to you at {values.email}.
          </p>
          <button
            type="button"
            className="link-underline"
            style={{ background: 'none', border: 0, justifySelf: 'start' }}
            onClick={() => {
              setValues({ name: '', company: '', email: '', phone: '', service: '', details: '' })
              setTouched({})
              setErrors({})
              setStatus('idle')
            }}
          >
            Send another enquiry
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          className={styles.form}
          onSubmit={onSubmit}
          noValidate
          aria-describedby="form-note"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -10 }}
        >
          <div ref={summaryRef} tabIndex={-1} className={styles.summaryWrap} aria-live="assertive">
            {status === 'error' && (
              <div className={styles.summary} role="alert">
                <p className={styles.summaryTitle}>{message}</p>
                {errorList.length > 0 && (
                  <ul>
                    {errorList.map(([k, v]) => (
                      <li key={k}>
                        <a href={`#f-${k}`}>{v}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className={styles.row}>
            {fields.map((f) => (
              <div key={f.name} className={`${styles.field} ${errors[f.name] ? styles.invalid : ''}`}>
                <label htmlFor={`f-${f.name}`} className={styles.label}>
                  {f.label}
                  {f.required ? <span aria-hidden="true"> *</span> : <span className={styles.optional}> (optional)</span>}
                </label>
                <input
                  id={`f-${f.name}`}
                  name={f.name}
                  type={f.type ?? 'text'}
                  autoComplete={f.autoComplete}
                  required={f.required}
                  aria-required={f.required}
                  aria-invalid={Boolean(errors[f.name])}
                  aria-describedby={errors[f.name] ? `e-${f.name}` : undefined}
                  value={values[f.name]}
                  onChange={(e) => update(f.name, e.target.value)}
                  onBlur={() => blur(f.name)}
                  className={styles.input}
                  inputMode={f.type === 'tel' ? 'tel' : undefined}
                />
                {errors[f.name] && (
                  <p id={`e-${f.name}`} className={styles.error}>
                    {errors[f.name]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className={`${styles.field} ${errors.service ? styles.invalid : ''}`}>
            <label htmlFor="f-service" className={styles.label}>
              Service required<span aria-hidden="true"> *</span>
            </label>
            <div className={styles.selectWrap}>
              <select
                id="f-service"
                name="service"
                required
                aria-required
                aria-invalid={Boolean(errors.service)}
                aria-describedby={errors.service ? 'e-service' : undefined}
                value={values.service}
                onChange={(e) => update('service', e.target.value)}
                onBlur={() => blur('service')}
                className={styles.input}
              >
                <option value="" disabled>
                  Select a service
                </option>
                {enquiryServices.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {errors.service && (
              <p id="e-service" className={styles.error}>
                {errors.service}
              </p>
            )}
          </div>

          <div className={`${styles.field} ${errors.details ? styles.invalid : ''}`}>
            <label htmlFor="f-details" className={styles.label}>
              Project details<span aria-hidden="true"> *</span>
            </label>
            <textarea
              id="f-details"
              name="details"
              rows={6}
              required
              aria-required
              aria-invalid={Boolean(errors.details)}
              aria-describedby={`d-hint${errors.details ? ' e-details' : ''}`}
              value={values.details}
              onChange={(e) => update('details', e.target.value)}
              onBlur={() => blur('details')}
              className={`${styles.input} ${styles.textarea}`}
            />
            <p id="d-hint" className={styles.hint}>
              Site location, sizes, quantities, materials and timelines all help us respond accurately.
            </p>
            {errors.details && (
              <p id="e-details" className={styles.error}>
                {errors.details}
              </p>
            )}
          </div>

          {/* Honeypot */}
          <div aria-hidden="true" className={styles.hp}>
            <label htmlFor="f-website">Website</label>
            <input id="f-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </div>

          <div className={styles.submitRow}>
            <p id="form-note" className={styles.hint}>
              Fields marked * are required.
            </p>
            <button type="submit" className="btn" disabled={status === 'submitting'} aria-busy={status === 'submitting'}>
              {status === 'submitting' ? 'Sending…' : 'Send enquiry'}
              <span className="btn-arrow" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
