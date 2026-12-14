'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { enquiryServices, enquirySizes, enquiryTimelines, services } from '@/content/site'
import { ENQUIRY_MAX, validateEnquiry, type Enquiry, type EnquiryErrors } from '@/lib/enquiry'
import { scrollToEnquiry } from '@/lib/enquiryLink'
import styles from './contact.module.css'

type Status = 'idle' | 'submitting' | 'success' | 'error'

const fields: { name: keyof Enquiry; label: string; type?: string; autoComplete?: string; required: boolean; hint?: string }[] = [
  { name: 'name', label: 'Name', autoComplete: 'name', required: true },
  { name: 'company', label: 'Company name', autoComplete: 'organization', required: false },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', required: true },
]

const EMPTY: Enquiry = { name: '', company: '', email: '', phone: '', service: '', size: '', timeline: '', details: '' }

/** A row of large selectable options (radio buttons styled as chips). */
function ChipGroup({
  name,
  legend,
  step,
  options,
  value,
  onChange,
  required,
  error,
}: {
  name: keyof Enquiry
  legend: string
  step: string
  options: readonly string[]
  value: string
  onChange: (v: string) => void
  required?: boolean
  error?: string
}) {
  return (
    <fieldset
      id={`f-${name}`}
      className={`${styles.chipGroup} ${error ? styles.invalid : ''}`}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `e-${name}` : undefined}
    >
      <legend className={styles.legend}>
        <span className={styles.step}>{step}</span>
        {legend}
        {required ? <span aria-hidden="true"> *</span> : <span className={styles.optional}> (optional)</span>}
      </legend>
      <div className={styles.chips}>
        {options.map((o) => (
          <label key={o} className={`${styles.chip} ${value === o ? styles.chipOn : ''}`}>
            <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} required={required} />
            <span>{o}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`e-${name}`} className={styles.error}>
          {error}
        </p>
      )}
    </fieldset>
  )
}

type Fallback = { phone: string | null; email: string | null }

export function ContactForm({ fallback }: { fallback?: Fallback }) {
  const params = useSearchParams()
  const preset = services.find((s) => s.slug === params.get('service'))?.title ?? ''
  const [values, setValues] = useState<Enquiry>({ ...EMPTY, service: preset })
  const [errors, setErrors] = useState<EnquiryErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Enquiry, boolean>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const summaryRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  // Shown with the error when the enquiry could not be sent at all (not for field errors).
  const [sendFailed, setSendFailed] = useState(false)

  // Arriving from a "Discuss your project" button elsewhere: land on the form.
  useEffect(() => {
    if (location.hash === '#enquiry') requestAnimationFrame(() => scrollToEnquiry())
  }, [])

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
    setTouched({ name: true, company: true, email: true, phone: true, service: true, size: true, timeline: true, details: true })
    setErrors(errs)
    if (Object.keys(errs).length) {
      setStatus('error')
      setMessage('Please correct the highlighted fields.')
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }

    setStatus('submitting')
    setMessage('')
    setSendFailed(false)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, website: honeypot }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors)
        else setSendFailed(true)
        setStatus('error')
        setMessage(json.message || 'We couldn’t send your enquiry just now.')
        requestAnimationFrame(() => summaryRef.current?.focus())
        return
      }
      setStatus('success')
      requestAnimationFrame(() => successRef.current?.focus())
    } catch {
      setStatus('error')
      setSendFailed(true)
      setMessage('We couldn’t reach our server. Please check your connection and try again.')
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
          <p className="eyebrow">Enquiry received</p>
          <h2 className="display display-2">
            Thank you, <em style={{ color: 'var(--c-accent)' }}>{values.name.split(' ')[0]}.</em>
          </h2>
          <p className="body-muted">
            We’re glad you thought of MORAFY. Your enquiry about <strong>{values.service.toLowerCase()}</strong> is with
            our team, who will study your requirements and reply personally at {values.email}.
          </p>
          <button
            type="button"
            className="link-underline"
            style={{ background: 'none', border: 0, justifySelf: 'start' }}
            onClick={() => {
              setValues(EMPTY)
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
                {sendFailed && !fallback?.phone && !fallback?.email && (
                  <p className={styles.summaryText}>Your details are still here. Please try again in a few minutes.</p>
                )}
                {sendFailed && (fallback?.phone || fallback?.email) && (
                  <p className={styles.summaryText}>
                    Your details are still here, so you can try again in a moment. Or reach us directly
                    {fallback.phone && (
                      <>
                        {' '}
                        on <a href={`tel:${fallback.phone.replace(/\s+/g, '')}`}>{fallback.phone}</a>
                      </>
                    )}
                    {fallback.phone && fallback.email && ' or'}
                    {fallback.email && (
                      <>
                        {' '}
                        at <a href={`mailto:${fallback.email}`}>{fallback.email}</a>
                      </>
                    )}
                    .
                  </p>
                )}
                {!sendFailed && errorList.length > 0 && (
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

          <ChipGroup
            name="service"
            step="01"
            legend="What are you planning?"
            options={enquiryServices}
            value={values.service}
            onChange={(v) => {
              update('service', v)
              setTouched((t) => ({ ...t, service: true }))
            }}
            required
            error={errors.service}
          />
          <ChipGroup
            name="size"
            step="02"
            legend="Project scale"
            options={enquirySizes}
            value={values.size}
            onChange={(v) => update('size', v)}
            error={errors.size}
          />
          <ChipGroup
            name="timeline"
            step="03"
            legend="Timeline"
            options={enquiryTimelines}
            value={values.timeline}
            onChange={(v) => update('timeline', v)}
            error={errors.timeline}
          />

          <p className={styles.legend}>
            <span className={styles.step}>04</span>Your details
          </p>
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
                  maxLength={ENQUIRY_MAX[f.name]}
                />
                {errors[f.name] && (
                  <p id={`e-${f.name}`} className={styles.error}>
                    {errors[f.name]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className={`${styles.field} ${errors.details ? styles.invalid : ''}`}>
            <label htmlFor="f-details" className={styles.label}>
              Project details<span aria-hidden="true"> *</span>
            </label>
            <textarea
              id="f-details"
              name="details"
              rows={6}
              maxLength={ENQUIRY_MAX.details}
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
              Site location, sizes, quantities, materials and timelines all help us respond accurately. At least 20
              characters{values.details.length > ENQUIRY_MAX.details - 300 && ` · ${ENQUIRY_MAX.details - values.details.length} characters left`}.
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
