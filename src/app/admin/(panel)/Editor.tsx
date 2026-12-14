'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { CmsDoc } from '@/content/cms'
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
    setBusy(true)
    setErr('')
    const fd = new FormData()
    fd.set('file', file)
    if (hint) fd.set('hint', hint)
    const res = await uploadImageAction(fd)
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
        {err ? <span className={styles.msgErr}>{err}</span> : <span className={styles.hint}>JPG, PNG or WebP, up to 4 MB.</span>}
      </div>
    </div>
  )
}

function Inputs({ fields, row, set, idPrefix }: { fields: Field[]; row: Row; set: (k: string, v: string) => void; idPrefix: string }) {
  return (
    <div className={styles.fields}>
      {fields.map((f) => {
        const id = `${idPrefix}-${f.key}`
        const wide = f.wide || f.type === 'textarea' || f.type === 'lines' || f.type === 'image'
        return (
          <div key={f.key} className={`${styles.field} ${wide ? styles.wide : ''}`}>
            <label className={styles.label} htmlFor={id}>
              {f.label}
            </label>
            {f.type === 'textarea' || f.type === 'lines' ? (
              <textarea id={id} className={styles.textarea} value={row[f.key]} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
            ) : f.type === 'select' ? (
              <select id={id} className={styles.select} value={row[f.key]} onChange={(e) => set(f.key, e.target.value)}>
                {f.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : f.type === 'image' ? (
              <ImageInput value={row[f.key]} onChange={(v) => set(f.key, v)} hint={row.title || row.name || f.key} />
            ) : (
              <input id={id} className={styles.input} value={row[f.key]} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
            )}
            {f.hint && <span className={styles.hint}>{f.hint}</span>}
          </div>
        )
      })}
    </div>
  )
}

function SaveBar({ section, dirty, customized, payload, onSaved }: { section: keyof CmsDoc; dirty: boolean; customized: boolean; payload: () => unknown; onSaved: () => void }) {
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState<ActionResult | null>(null)
  const router = useRouter()
  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      const res = await fn()
      setMsg(res)
      if (res.ok) {
        onSaved()
        router.refresh()
      }
    })
  return (
    <div className={styles.bar}>
      <button type="button" className={styles.btn} disabled={pending || !dirty} onClick={() => run(() => saveSectionAction(section, payload()))}>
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
      {msg && <span className={msg.ok ? styles.msgOk : styles.msgErr}>{msg.message}</span>}
    </div>
  )
}

/** Edits one object (e.g. contact details). */
export function SingleEditor({ section, fields, initial, customized }: { section: keyof CmsDoc; fields: Field[]; initial: Record<string, unknown>; customized: boolean }) {
  const [row, setRow] = useState(() => toRow(fields, initial))
  const [dirty, setDirty] = useState(false)
  return (
    <>
      <div className={styles.card}>
        <Inputs fields={fields} row={row} idPrefix={section} set={(k, v) => (setRow((r) => ({ ...r, [k]: v })), setDirty(true))} />
      </div>
      <SaveBar section={section} dirty={dirty} customized={customized} payload={() => row} onSaved={() => setDirty(false)} />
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
        <section key={keys[i]} className={styles.card} aria-label={`${itemLabel} ${i + 1}`}>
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
            set={(key, v) => change((r, k) => [r.map((x, xi) => (xi === i ? { ...x, [key]: v } : x)), k])}
          />
        </section>
      ))}
      {rows.length < max && (
        <button type="button" className={styles.btnGhost} onClick={() => change((r, k) => [[...r, blank(fields)], [...k, next.current++]])}>
          + Add {itemLabel.toLowerCase()}
        </button>
      )}
      <SaveBar section={section} dirty={dirty} customized={customized} payload={() => rows} onSaved={() => setDirty(false)} />
    </>
  )
}
