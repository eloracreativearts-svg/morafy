'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { CmsDoc } from '@/content/cms'
import { SECTION_RULES, describeErrors, hasRules, validateSection, type FieldRule, type SectionError } from '@/lib/cmsRules'
import { resetSectionAction, saveSectionAction, uploadImageAction, type ActionResult } from '../actions'
import styles from '../admin.module.css'

export type Field = {
  key: string
  label: string
  type?: 'text' | 'textarea' | 'select' | 'image' | 'lines'
  options?: readonly string[]
  placeholder?: string
  hint?: string
  wide?: boolean
}

type Row = Record<string, string>

const toRow = (fields: Field[], v: Record<string, unknown> = {}): Row =>
  Object.fromEntries(fields.map((f) => [f.key, Array.isArray(v[f.key]) ? (v[f.key] as string[]).join('\n') : v[f.key] == null ? '' : String(v[f.key])]))

const blank = (fields: Field[]): Row => Object.fromEntries(fields.map((f) => [f.key, f.type === 'select' && f.options ? f.options[0] : '']))

/** Image picker: uploads to the FTP storage and keeps the returned public URL. */
export function ImageInput({ value, onChange, hint }: { value: string; onChange: (url: string) => void; hint?: string }) {
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  async function upload(file: File) {
    setErr('')
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) return setErr('Use a JPG, PNG, WebP or AVIF image.')
    if (file.size > 4 * 1024 * 1024) return setErr(`This image is ${(file.size / 1024 / 1024).toFixed(1)} MB. Images must be 4 MB or smaller; please compress it and try again.`)
    setBusy(true)
    const fd = new FormData()
    fd.set('file', file)
    if (hint) fd.set('hint', hint)
    const res = await uploadImageAction(fd).catch(() => ({ ok: false, message: 'Upload failed. Check your connection and try again.' }) as ActionResult)
    setBusy(false)
    if (res.ok && res.url) onChange(res.url)
    else setErr(res.message ?? 'Upload failed.')
  }
  return (
    <div className={styles.imageField}>
      <div className={styles.thumb} style={value ? { backgroundImage: `url("${value}")` } : undefined}>
        {!value && 'No image'}
      </div>
      <div style={{ display: 'grid', gap: '0.4rem', minWidth: 0, flex: 1 }}>
        <div className={styles.actions}>
          <button type="button" className={styles.btnSmall} onClick={() => ref.current?.click()} disabled={busy}>
            {busy ? 'Uploading…' : value ? 'Replace' : 'Upload'}
          </button>
          {value && (
            <button type="button" className={styles.btnSmall} onClick={() => onChange('')}>
              Remove
            </button>
          )}
        </div>
        <input
          ref={ref}
          className={styles.hiddenInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          tabIndex={-1}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) upload(f)
            e.target.value = ''
          }}
        />
        {err ? (
          <span className={styles.msgErr} role="alert">
            {err}
          </span>
        ) : (
          <span className={styles.hint}>JPG, PNG, WebP or AVIF, up to 4 MB.</span>
        )}
      </div>
    </div>
  )
}

function Inputs({
  fields,
  row,
  set,
  idPrefix,
  rules,
  errors,
}: {
  fields: Field[]
  row: Row
  set: (k: string, v: string) => void
  idPrefix: string
  rules?: Record<string, FieldRule>
  errors?: Record<string, string>
}) {
  return (
    <div className={styles.fields}>
      {fields.map((f) => {
        const id = `${idPrefix}-${f.key}`
        const wide = f.wide || f.type === 'textarea' || f.type === 'lines' || f.type === 'image'
        const rule = rules?.[f.key]
        const err = errors?.[f.key]
        const describedBy = [f.hint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(' ') || undefined
        const common = {
          id,
          'aria-invalid': err ? true : undefined,
          'aria-required': rule?.required || undefined,
          'aria-describedby': describedBy,
        }
        const maxLength = rule && !rule.maxLines && f.type !== 'image' ? rule.max : undefined
        return (
          <div key={f.key} className={`${styles.field} ${wide ? styles.wide : ''} ${err ? styles.fieldInvalid : ''}`}>
            <label className={styles.label} htmlFor={id}>
              {f.label}
              {rule?.required && (
                <span className={styles.req} aria-hidden="true">
                  {' '}
                  *
                </span>
              )}
            </label>
            {f.type === 'textarea' || f.type === 'lines' ? (
              <textarea {...common} className={styles.textarea} value={row[f.key]} placeholder={f.placeholder} maxLength={maxLength} onChange={(e) => set(f.key, e.target.value)} />
            ) : f.type === 'select' ? (
              <select {...common} className={styles.select} value={row[f.key]} onChange={(e) => set(f.key, e.target.value)}>
                {f.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : f.type === 'image' ? (
              <div id={id} tabIndex={-1}>
                <ImageInput value={row[f.key]} onChange={(v) => set(f.key, v)} hint={row.title || row.name || f.key} />
              </div>
            ) : (
              <input
                {...common}
                className={styles.input}
                type={rule?.format === 'email' ? 'email' : rule?.format === 'phone' ? 'tel' : 'text'}
                inputMode={rule?.format === 'phone' ? 'tel' : undefined}
                value={row[f.key]}
                placeholder={f.placeholder}
                maxLength={maxLength}
                onChange={(e) => set(f.key, e.target.value)}
              />
            )}
            {f.hint && (
              <span id={`${id}-hint`} className={styles.hint}>
                {f.hint}
              </span>
            )}
            {err && (
              <span id={`${id}-err`} className={styles.fieldError}>
                {err}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** Field errors for one item, keyed by field. */
const errorsFor = (errors: SectionError[], index: number | null) =>
  Object.fromEntries(errors.filter((e) => e.index === index).map((e) => [e.key, e.message]))

function SaveBar({
  section,
  dirty,
  customized,
  payload,
  onSaved,
  check,
}: {
  section: keyof CmsDoc
  dirty: boolean
  customized: boolean
  payload: () => unknown
  onSaved: () => void
  /** Runs before saving; returns an error message to stop the save. */
  check?: () => string | null
}) {
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState<ActionResult | null>(null)
  const router = useRouter()
  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      const res = await fn().catch(() => ({ ok: false, message: 'Could not reach the server. Check your connection and try again.' }) as ActionResult)
      setMsg(res)
      if (res.ok) {
        onSaved()
        router.refresh()
      }
    })
  return (
    <div className={styles.bar}>
      <button
        type="button"
        className={styles.btn}
        disabled={pending || !dirty}
        onClick={() => {
          const problem = check?.()
          if (problem) return setMsg({ ok: false, message: problem })
          run(() => saveSectionAction(section, payload()))
        }}
      >
        {pending ? 'Saving…' : 'Save and publish'}
      </button>
      {customized && (
        <button
          type="button"
          className={styles.btnGhost}
          disabled={pending}
          onClick={() => {
            if (window.confirm('Remove your saved changes for this section and go back to the website defaults?')) run(() => resetSectionAction(section))
          }}
        >
          Reset to defaults
        </button>
      )}
      {dirty && !pending && <span className={styles.hint}>Unsaved changes</span>}
      {msg && (
        <span className={msg.ok ? styles.msgOk : styles.msgErr} role={msg.ok ? 'status' : 'alert'}>
          {msg.message}
        </span>
      )}
    </div>
  )
}

/** Validation state for an editor: errors appear after the first save attempt and then update live. */
function useChecks(section: keyof CmsDoc, value: () => unknown, firstErrorId: (e: SectionError) => string) {
  const [show, setShow] = useState(false)
  const errors = show && hasRules(section) ? validateSection(section, value()) : []
  const check = () => {
    if (!hasRules(section)) return null
    const errs = validateSection(section, value())
    if (!errs.length) return null
    setShow(true)
    requestAnimationFrame(() => {
      const el = document.getElementById(firstErrorId(errs[0]))
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      el?.focus({ preventScroll: true })
    })
    return describeErrors(section, errs)
  }
  const rules = hasRules(section) ? (SECTION_RULES[section].fields as Record<string, FieldRule>) : undefined
  return { errors, check, rules, reset: () => setShow(false) }
}

/** Edits one object (e.g. contact details). */
export function SingleEditor({ section, fields, initial, customized }: { section: keyof CmsDoc; fields: Field[]; initial: Record<string, unknown>; customized: boolean }) {
  const [row, setRow] = useState(() => toRow(fields, initial))
  const [dirty, setDirty] = useState(false)
  const v = useChecks(section, () => row, (e) => `${section}-${e.key}`)
  return (
    <>
      <div className={styles.card}>
        <Inputs
          fields={fields}
          row={row}
          idPrefix={section}
          rules={v.rules}
          errors={errorsFor(v.errors, null)}
          set={(k, val) => (setRow((r) => ({ ...r, [k]: val })), setDirty(true))}
        />
      </div>
      <SaveBar section={section} dirty={dirty} customized={customized} payload={() => row} check={v.check} onSaved={() => (setDirty(false), v.reset())} />
    </>
  )
}

/** Edits a list of items (clients, projects, jobs…) with add, remove and reorder. */
export function ListEditor({
  section,
  fields,
  initial,
  customized,
  itemLabel,
  titleKey,
  max = 60,
}: {
  section: keyof CmsDoc
  fields: Field[]
  initial: Record<string, unknown>[]
  customized: boolean
  itemLabel: string
  titleKey: string
  max?: number
}) {
  const [rows, setRows] = useState<Row[]>(() => initial.map((v) => toRow(fields, v)))
  const [keys, setKeys] = useState(() => initial.map((_, i) => i))
  const [dirty, setDirty] = useState(false)
  const next = useRef(initial.length)
  const v = useChecks(section, () => rows, (e) => (e.index == null ? '' : `${section}-${keys[e.index]}-${e.key}`))
  const change = (fn: (r: Row[], k: number[]) => [Row[], number[]]) => {
    const [r, k] = fn(rows, keys)
    setRows(r)
    setKeys(k)
    setDirty(true)
  }
  const move = (i: number, d: number) =>
    change((r, k) => {
      const j = i + d
      if (j < 0 || j >= r.length) return [r, k]
      const r2 = [...r]
      const k2 = [...k]
      ;[r2[i], r2[j]] = [r2[j], r2[i]]
      ;[k2[i], k2[j]] = [k2[j], k2[i]]
      return [r2, k2]
    })
  return (
    <>
      {rows.length === 0 && <div className={styles.empty}>No {itemLabel.toLowerCase()}s yet. Add the first one below.</div>}
      {rows.map((row, i) => (
        <section
          key={keys[i]}
          className={`${styles.card} ${v.errors.some((e) => e.index === i) ? styles.cardInvalid : ''}`}
          aria-label={`${itemLabel} ${i + 1}`}
        >
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>
              {i + 1}. {row[titleKey] || `New ${itemLabel.toLowerCase()}`}
            </h2>
            <div className={styles.actions}>
              <button type="button" className={styles.btnSmall} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                ↑
              </button>
              <button type="button" className={styles.btnSmall} onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move down">
                ↓
              </button>
              <button type="button" className={styles.btnDanger} onClick={() => change((r, k) => [r.filter((_, x) => x !== i), k.filter((_, x) => x !== i)])}>
                Remove
              </button>
            </div>
          </div>
          <Inputs
            fields={fields}
            row={row}
            idPrefix={`${section}-${keys[i]}`}
            rules={v.rules}
            errors={errorsFor(v.errors, i)}
            set={(key, v) => change((r, k) => [r.map((x, xi) => (xi === i ? { ...x, [key]: v } : x)), k])}
          />
        </section>
      ))}
      {rows.length < max && (
        <button type="button" className={styles.btnGhost} onClick={() => change((r, k) => [[...r, blank(fields)], [...k, next.current++]])}>
          + Add {itemLabel.toLowerCase()}
        </button>
      )}
      <SaveBar section={section} dirty={dirty} customized={customized} payload={() => rows} check={v.check} onSaved={() => (setDirty(false), v.reset())} />
    </>
  )
}
