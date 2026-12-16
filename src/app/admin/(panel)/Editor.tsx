'use client'

import { useCallback, useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import type { CmsDoc } from '@/content/cms'
import { SECTION_RULES, hasRules, itemErrors, todayIST, type FieldRule } from '@/lib/cmsRules'
import { resetSectionAction, saveSectionAction, uploadImageAction, type ActionResult } from '../actions'
import { pageList, rangeText } from './Pager'
import styles from '../admin.module.css'

export type Field = {
  key: string
  label: string
  type?: 'text' | 'textarea' | 'select' | 'image' | 'lines' | 'date'
  options?: readonly string[]
  placeholder?: string
  hint?: string
  wide?: boolean
  /** Fields with the same group are shown together under that heading in the edit panel. */
  group?: string
}

export type Row = Record<string, string>

const toRow = (fields: Field[], v: Record<string, unknown> = {}): Row =>
  Object.fromEntries(fields.map((f) => [f.key, Array.isArray(v[f.key]) ? (v[f.key] as string[]).join('\n') : v[f.key] == null ? '' : String(v[f.key])]))

const blank = (fields: Field[]): Row => Object.fromEntries(fields.map((f) => [f.key, f.type === 'select' && f.options ? f.options[0] : '']))

const trimRow = (row: Row): Row => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v.trim()]))

const sameRow = (a: Row, b: Row) => Object.keys({ ...a, ...b }).every((k) => (a[k] ?? '') === (b[k] ?? ''))

const SERVER_DOWN: ActionResult = { ok: false, message: 'Could not reach the server. Check your connection and try again.' }

/* ------------------------------------------------------------------ toasts */

type Toast = { id: number; ok: boolean; text: string }

function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const n = useRef(0)
  const push = useCallback((ok: boolean, text: string) => {
    const id = ++n.current
    setToasts((t) => [...t.slice(-2), { id, ok, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), ok ? 4000 : 7000)
  }, [])
  const view = (
    <div className={styles.toasts} aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`${styles.toast} ${t.ok ? styles.toastOk : styles.toastErr}`} role={t.ok ? 'status' : 'alert'}>
          <span aria-hidden="true">{t.ok ? '✓' : '!'}</span>
          {t.text}
        </div>
      ))}
    </div>
  )
  return { push, view }
}

/* ------------------------------------------------------------------ image */

/** Image picker: uploads to the FTP storage and keeps the returned public URL. */
export function ImageInput({ value, onChange, hint, id }: { value: string; onChange: (url: string) => void; hint?: string; id?: string }) {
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
          <button id={id} type="button" className={styles.btnSmall} onClick={() => ref.current?.click()} disabled={busy}>
            {busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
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
          aria-label="Choose image file"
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

/* ------------------------------------------------------------------ fields */

export function Inputs({
  fields,
  row,
  set,
  idPrefix,
  rules,
  errors,
  onBlurField,
}: {
  fields: Field[]
  row: Row
  set: (k: string, v: string) => void
  idPrefix: string
  rules?: Record<string, FieldRule>
  errors?: Record<string, string>
  onBlurField?: (k: string) => void
}) {
  // Keep fields in their groups, in the order the groups first appear.
  const groups: [string, Field[]][] = []
  for (const f of fields) {
    const g = groups.find(([name]) => name === (f.group ?? ''))
    if (g) g[1].push(f)
    else groups.push([f.group ?? '', [f]])
  }
  const one = (f: Field) => {
    const id = `${idPrefix}-${f.key}`
    const wide = f.wide || f.type === 'textarea' || f.type === 'lines' || f.type === 'image'
    const rule = rules?.[f.key]
    const err = errors?.[f.key]
    const value = row[f.key] ?? ''
    const counted = rule && !rule.maxLines && f.type !== 'image' && f.type !== 'select' && f.type !== 'date'
    const lines = rule?.maxLines ? value.split('\n').filter((l) => l.trim()).length : 0
    const describedBy = [f.hint && !err && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(' ') || undefined
    const common = {
      id,
      'aria-invalid': err ? true : undefined,
      'aria-required': rule?.required || undefined,
      'aria-describedby': describedBy,
      onBlur: () => onBlurField?.(f.key),
    }
    const maxLength = counted ? rule.max : undefined
    return (
      <div key={f.key} className={`${styles.field} ${wide ? styles.wide : ''} ${err ? styles.fieldInvalid : ''}`}>
        <span className={styles.labelRow}>
          <label className={styles.label} htmlFor={id}>
            {f.label}
            {rule?.required && (
              <span className={styles.req} aria-hidden="true">
                {' '}
                *
              </span>
            )}
            {rule?.required && <span className={styles.srOnly}> (required)</span>}
          </label>
          {counted && (
            <span className={`${styles.counter} ${value.length > rule.max * 0.9 ? styles.counterNear : ''}`} aria-hidden="true">
              {value.length}/{rule.max}
            </span>
          )}
          {rule?.maxLines && (
            <span className={`${styles.counter} ${lines > rule.maxLines ? styles.counterNear : ''}`} aria-hidden="true">
              {lines}/{rule.maxLines} lines
            </span>
          )}
        </span>
        {f.type === 'textarea' || f.type === 'lines' ? (
          <textarea {...common} className={styles.textarea} value={value} placeholder={f.placeholder} maxLength={maxLength} onChange={(e) => set(f.key, e.target.value)} />
        ) : f.type === 'select' ? (
          <select {...common} className={styles.select} value={value} onChange={(e) => set(f.key, e.target.value)}>
            {f.options?.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : f.type === 'image' ? (
          <ImageInput id={id} value={value} onChange={(v) => set(f.key, v)} hint={row.title || row.name || f.key} />
        ) : f.type === 'date' ? (
          <input {...common} className={styles.input} type="date" min={todayIST()} value={value} onChange={(e) => set(f.key, e.target.value)} />
        ) : (
          <input
            {...common}
            className={styles.input}
            type={rule?.format === 'email' ? 'email' : rule?.format === 'phone' ? 'tel' : rule?.format === 'link' ? 'url' : 'text'}
            inputMode={rule?.format === 'phone' ? 'tel' : rule?.format === 'pin' ? 'numeric' : undefined}
            value={value}
            placeholder={f.placeholder}
            maxLength={maxLength}
            onChange={(e) => set(f.key, e.target.value)}
          />
        )}
        {err && (
          <span id={`${id}-err`} className={styles.fieldError}>
            {err}
          </span>
        )}
        {f.hint && !err && (
          <span id={`${id}-hint`} className={styles.hint}>
            {f.hint}
          </span>
        )}
      </div>
    )
  }
  return (
    <>
      {groups.map(([name, fs]) => (
        <section key={name || '_'} className={styles.group} aria-label={name || undefined}>
          {name && <h3 className={styles.groupTitle}>{name}</h3>}
          <div className={styles.fields}>{fs.map(one)}</div>
        </section>
      ))}
    </>
  )
}

/** Validation for one form: errors show per field once it is left or after a save attempt, then update live. */
function useFormChecks(section: keyof CmsDoc, row: Row, idPrefix: string) {
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [all, setAll] = useState(false)
  const ruled = hasRules(section)
  const errs = ruled ? itemErrors(section, row) : {}
  const shown = Object.fromEntries(Object.entries(errs).filter(([k]) => all || touched[k]))
  const rules = ruled ? (SECTION_RULES[section].fields as Record<string, FieldRule>) : undefined
  /** Returns true when the form is valid; otherwise shows every error and focuses the first. */
  const check = (fields: Field[]) => {
    setAll(true)
    const first = fields.find((f) => errs[f.key])
    if (!first) return true
    requestAnimationFrame(() => {
      const el = document.getElementById(`${idPrefix}-${first.key}`)
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      el?.focus({ preventScroll: true })
    })
    return false
  }
  const reset = () => (setTouched({}), setAll(false))
  return { shown, count: Object.keys(errs).length, rules, check, reset, touch: (k: string) => setTouched((t) => ({ ...t, [k]: true })) }
}

/** Warn before leaving the page while there are unsaved changes. */
function useLeaveWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
}

/* ------------------------------------------------------------------ dialogs */

function ConfirmDialog({ title, body, confirm, danger, onConfirm, onCancel, busy }: { title: string; body: ReactNode; confirm: string; danger?: boolean; onConfirm: () => void; onCancel: () => void; busy?: boolean }) {
  const ref = useRef<HTMLButtonElement>(null)
  const cancel = useRef(onCancel)
  cancel.current = onCancel
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      cancel.current()
    }
    window.addEventListener('keydown', esc, true)
    return () => (window.removeEventListener('keydown', esc, true), back?.focus?.())
  }, [])
  return (
    <div className={styles.overlay} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className={styles.dialog} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body">
        <h2 id="confirm-title" className={styles.dialogTitle}>
          {title}
        </h2>
        <div id="confirm-body" className={styles.dialogBody}>
          {body}
        </div>
        <div className={styles.dialogActions}>
          <button type="button" className={styles.btnGhost} onClick={onCancel} ref={ref} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={`${styles.btn} ${danger ? styles.btnDangerSolid : ''}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'Working…' : confirm}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Side panel for adding or editing one item. */
function Drawer({
  section,
  title,
  fields,
  initial,
  isNew,
  itemLabel,
  onSave,
  onClose,
}: {
  section: keyof CmsDoc
  title: string
  fields: Field[]
  initial: Row
  isNew: boolean
  itemLabel: string
  onSave: (row: Row) => Promise<ActionResult>
  onClose: () => void
}) {
  const [row, setRow] = useState(initial)
  const [pending, start] = useTransition()
  const [serverMsg, setServerMsg] = useState('')
  const [askDiscard, setAskDiscard] = useState(false)
  const idPrefix = `${section}-edit`
  const v = useFormChecks(section, row, idPrefix)
  const dirty = !sameRow(row, initial)
  useLeaveWarning(dirty)
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)

  const close = useCallback(() => (dirty ? setAskDiscard(true) : onClose()), [dirty, onClose])

  useEffect(() => {
    opener.current = document.activeElement
    const first = panel.current?.querySelector<HTMLElement>('input:not([type=file]), textarea, select')
    first?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      ;(opener.current as HTMLElement | null)?.focus?.()
    }
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !askDiscard) close()
      // Keep keyboard focus inside the panel.
      if (e.key === 'Tab' && panel.current) {
        const els = [...panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([type=file]), textarea, select, a[href]')]
        if (!els.length) return
        const [a, b] = [els[0], els[els.length - 1]]
        if (e.shiftKey && document.activeElement === a) (e.preventDefault(), b.focus())
        else if (!e.shiftKey && document.activeElement === b) (e.preventDefault(), a.focus())
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [close, askDiscard])

  const save = () => {
    setServerMsg('')
    const clean = trimRow(row)
    setRow(clean)
    if (!v.check(fields)) return setServerMsg(`Not saved. Fix the ${v.count === 1 ? 'highlighted field' : `${v.count} highlighted fields`} first.`)
    start(async () => {
      const res = await onSave(clean)
      if (!res.ok) setServerMsg(res.message ?? 'Could not save.')
    })
  }

  return (
    <div className={styles.overlay} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={panel} className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header className={styles.drawerHead}>
          <div>
            <span className={styles.eyebrow}>{isNew ? `New ${itemLabel.toLowerCase()}` : `Edit ${itemLabel.toLowerCase()}`}</span>
            <h2 id="drawer-title" className={styles.drawerTitle}>
              {title}
            </h2>
          </div>
          <button type="button" className={styles.iconBtn} onClick={close} aria-label="Close">
            ×
          </button>
        </header>
        <form
          className={styles.drawerBody}
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <p className={styles.hint} style={{ margin: 0 }}>
            Fields marked <span className={styles.req}>*</span> are required.
          </p>
          <Inputs fields={fields} row={row} idPrefix={idPrefix} rules={v.rules} errors={v.shown} onBlurField={v.touch} set={(k, val) => setRow((r) => ({ ...r, [k]: val }))} />
          <button type="submit" hidden />
        </form>
        <footer className={styles.drawerFoot}>
          {serverMsg && (
            <p className={styles.loginAlert} role="alert">
              {serverMsg}
            </p>
          )}
          <div className={styles.actions}>
            <button type="button" className={styles.btn} onClick={save} disabled={pending || (!dirty && !isNew)}>
              {pending ? 'Saving…' : isNew ? `Add ${itemLabel.toLowerCase()}` : 'Save changes'}
            </button>
            <button type="button" className={styles.btnGhost} onClick={close} disabled={pending}>
              Cancel
            </button>
            {dirty && !pending && <span className={styles.hint}>Unsaved changes</span>}
          </div>
        </footer>
      </div>
      {askDiscard && (
        <ConfirmDialog
          title="Discard your changes?"
          body="You have edits that haven't been saved. If you close now they will be lost."
          confirm="Discard changes"
          danger
          onConfirm={onClose}
          onCancel={() => setAskDiscard(false)}
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ list */

/** Edits a list of items (clients, projects, jobs…): table view, side panel for add and edit, reorder and delete. Every change is published at once. */
export function ListEditor({
  section,
  fields,
  initial,
  customized,
  itemLabel,
  titleKey,
  summaryKeys = [],
  max = 60,
  publicHref,
  sample = false,
}: {
  section: keyof CmsDoc
  fields: Field[]
  initial: Record<string, unknown>[]
  customized: boolean
  itemLabel: string
  titleKey: string
  /** Fields shown under the title in the list. */
  summaryKeys?: string[]
  max?: number
  /** The public page this section appears on. */
  publicHref?: string
  /** True when the items are sample content (not yet saved by MORAFY). */
  sample?: boolean
}) {
  const [rows, setRows] = useState<Row[]>(() => initial.map((v) => toRow(fields, v)))
  const [isCustom, setIsCustom] = useState(customized)
  const [editing, setEditing] = useState<{ index: number | null; row: Row } | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)
  const [askReset, setAskReset] = useState(false)
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const toast = useToasts()
  const router = useRouter()
  const imageKey = fields.find((f) => f.type === 'image')?.key
  const label = itemLabel.toLowerCase()
  const PAGE = 10

  /** Publish a new list; on failure nothing changes on screen and the reason is shown. */
  async function publish(next: Row[], okText: string): Promise<ActionResult> {
    setBusy(true)
    const res = await saveSectionAction(section, next).catch(() => SERVER_DOWN)
    setBusy(false)
    if (res.ok) {
      setRows(next)
      setIsCustom(true)
      toast.push(true, okText)
      router.refresh()
    } else toast.push(false, res.message ?? 'Could not save.')
    return res
  }

  const q = query.trim().toLowerCase()
  const indexed = useMemo(() => rows.map((row, index) => ({ row, index })), [rows])
  const shown = q ? indexed.filter(({ row }) => Object.values(row).some((v) => v.toLowerCase().includes(q))) : indexed
  const pages = Math.max(1, Math.ceil(shown.length / PAGE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PAGE
  const visible = shown.slice(start, start + PAGE)
  const today = todayIST()

  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= rows.length) return
    const next = [...rows]
    ;[next[i], next[j]] = [next[j], next[i]]
    publish(next, 'Order saved.')
  }

  return (
    <>
      <div className={styles.tWrap}>
        <div className={styles.tToolbar}>
          <span className={styles.countPill}>
            {rows.length} {rows.length === 1 ? label : `${label}s`}
            {max < 60 && <span className={styles.hint}> · max {max}</span>}
          </span>
          {rows.length > 8 && (
            <label className={styles.tSearch}>
              <span className={styles.srOnly}>Search {label}s</span>
              <input className={styles.input} type="search" placeholder={`Search ${label}s…`} value={query} onChange={(e) => (setQuery(e.target.value), setPage(1))} />
            </label>
          )}
          <span className={styles.toolbarEnd}>
            {publicHref && (
              <a className={styles.btnGhost} href={publicHref} target="_blank" rel="noreferrer">
                View on site ↗
              </a>
            )}
            <button type="button" className={styles.btn} disabled={rows.length >= max || busy} onClick={() => setEditing({ index: null, row: blank(fields) })}>
              + Add {label}
            </button>
          </span>
        </div>

        {rows.length === 0 ? (
          <div className={styles.emptyState}>
            <strong>No {label}s yet.</strong>
            <span>Use “Add {label}” to create the first one. It appears on the website as soon as you save.</span>
          </div>
        ) : (
          <div className={styles.tScroll}>
            <table className={`${styles.table} ${styles.listTable}`}>
              <thead>
                <tr>
                  <th scope="col">#</th>
                  {imageKey && <th scope="col">Image</th>}
                  <th scope="col">{fields.find((f) => f.key === titleKey)?.label ?? 'Title'}</th>
                  <th scope="col">Order</th>
                  <th scope="col">
                    <span className={styles.srOnly}>Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map(({ row, index: i }) => {
                  const name = row[titleKey] || `Untitled ${label}`
                  const errs = hasRules(section) ? Object.keys(itemErrors(section, row)).length : 0
                  const closed = row.closes && row.closes < today
                  return (
                    <tr key={i}>
                      <td className={styles.tdNum} data-label="#">
                        {i + 1}
                      </td>
                      {imageKey && (
                        <td data-label="Image">
                          {row[imageKey] ? (
                            <span className={styles.tThumb} style={{ backgroundImage: `url("${row[imageKey]}")` }} role="img" aria-label={`${name} image`} />
                          ) : (
                            <span className={`${styles.tThumb} ${styles.tThumbEmpty}`}>No image</span>
                          )}
                        </td>
                      )}
                      <td data-label="Item">
                        <strong className={styles.tName}>
                          {name}
                          {sample && !isCustom && <span className={styles.sampleTag}>Sample</span>}
                          {closed && <span className={styles.closedTag}>Closed</span>}
                          {errs > 0 && <span className={styles.closedTag}>Needs fixing</span>}
                        </strong>
                        {summaryKeys.length > 0 && (
                          <span className={styles.tSub}>
                            {summaryKeys
                              .map((k) => row[k])
                              .filter(Boolean)
                              .map((t) => (t.length > 90 ? `${t.slice(0, 88)}…` : t))
                              .join(' · ') || '—'}
                          </span>
                        )}
                      </td>
                      <td data-label="Order">
                        <span className={styles.reorder}>
                          <button type="button" className={styles.iconBtnSmall} onClick={() => move(i, -1)} disabled={i === 0 || busy || !!q} aria-label={`Move ${name} up`}>
                            ↑
                          </button>
                          <button type="button" className={styles.iconBtnSmall} onClick={() => move(i, 1)} disabled={i === rows.length - 1 || busy || !!q} aria-label={`Move ${name} down`}>
                            ↓
                          </button>
                        </span>
                      </td>
                      <td data-label="Actions">
                        <span className={styles.tActions}>
                          <button type="button" className={styles.btnSmall} onClick={() => setEditing({ index: i, row })} disabled={busy} aria-label={`Edit ${name}`}>
                            Edit
                          </button>
                          <button type="button" className={`${styles.btnSmall} ${styles.btnSmallDanger}`} onClick={() => setDeleting(i)} disabled={busy} aria-label={`Delete ${name}`}>
                            Delete
                          </button>
                        </span>
                      </td>
                    </tr>
                  )
                })}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={imageKey ? 5 : 4} className={styles.tEmpty}>
                      Nothing matches “{query}”.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {shown.length > PAGE && (
          <nav className={styles.tPager} aria-label={`${itemLabel} pages`}>
            <span className={styles.tRange}>{rangeText(start, PAGE, shown.length)}</span>
            <div className={styles.tPages}>
              <button type="button" className={styles.btnSmall} disabled={current === 1} onClick={() => setPage(current - 1)} aria-label="Previous page">
                ‹ Prev
              </button>
              {pageList(current, pages).map((p, i) =>
                p === '…' ? (
                  <span key={`g${i}`} className={styles.tGap} aria-hidden="true">
                    …
                  </span>
                ) : (
                  <button key={p} type="button" className={`${styles.btnSmall} ${p === current ? styles.tPageOn : ''}`} aria-current={p === current ? 'page' : undefined} aria-label={`Page ${p}`} onClick={() => setPage(p)}>
                    {p}
                  </button>
                ),
              )}
              <button type="button" className={styles.btnSmall} disabled={current === pages} onClick={() => setPage(current + 1)} aria-label="Next page">
                Next ›
              </button>
            </div>
          </nav>
        )}
      </div>

      {isCustom && (
        <p className={styles.resetLine}>
          <button type="button" className={styles.linkBtn} onClick={() => setAskReset(true)} disabled={busy}>
            Reset this section to the website defaults
          </button>
        </p>
      )}

      {editing && (
        <Drawer
          key={editing.index ?? 'new'}
          section={section}
          fields={fields}
          initial={editing.row}
          isNew={editing.index == null}
          itemLabel={itemLabel}
          title={editing.index == null ? `Add ${label}` : editing.row[titleKey] || `Untitled ${label}`}
          onClose={() => setEditing(null)}
          onSave={async (row) => {
            const isNew = editing.index == null
            const next = isNew ? [...rows, row] : rows.map((r, i) => (i === editing.index ? row : r))
            const res = await publish(next, isNew ? `${itemLabel} added.` : 'Changes saved.')
            if (res.ok) {
              setEditing(null)
              if (isNew) setPage(Math.ceil(next.length / PAGE))
            }
            return res
          }}
        />
      )}

      {deleting != null && rows[deleting] && (
        <ConfirmDialog
          title={`Delete this ${label}?`}
          body={
            <>
              <strong>{rows[deleting][titleKey] || `Untitled ${label}`}</strong> will be removed from the website straight away. This can&apos;t be undone.
            </>
          }
          confirm="Delete"
          danger
          busy={busy}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            const res = await publish(
              rows.filter((_, i) => i !== deleting),
              `${itemLabel} deleted.`,
            )
            if (res.ok) setDeleting(null)
          }}
        />
      )}

      {askReset && (
        <ConfirmDialog
          title="Reset to the website defaults?"
          body="Your saved items for this section will be removed and the website will show its built-in defaults again."
          confirm="Reset section"
          danger
          busy={busy}
          onCancel={() => setAskReset(false)}
          onConfirm={async () => {
            setBusy(true)
            const res = await resetSectionAction(section).catch(() => SERVER_DOWN)
            setBusy(false)
            setAskReset(false)
            toast.push(res.ok, res.message ?? (res.ok ? 'Reset.' : 'Could not reset.'))
            if (res.ok) {
              setIsCustom(false)
              router.refresh()
              // Reload so the list shows the defaults the server now serves.
              setTimeout(() => window.location.reload(), 600)
            }
          }}
        />
      )}
      {toast.view}
    </>
  )
}

/* ------------------------------------------------------------------ single */

/** Edits one object (contact details), with an optional live preview beside the form. */
export function SingleEditor({
  section,
  fields,
  initial,
  customized,
  preview,
}: {
  section: keyof CmsDoc
  fields: Field[]
  initial: Record<string, unknown>
  customized: boolean
  preview?: (row: Row) => ReactNode
}) {
  const [saved, setSaved] = useState(() => toRow(fields, initial))
  const [row, setRow] = useState(saved)
  const [pending, start] = useTransition()
  const [isCustom, setIsCustom] = useState(customized)
  const [askReset, setAskReset] = useState(false)
  const [msg, setMsg] = useState('')
  const toast = useToasts()
  const router = useRouter()
  const v = useFormChecks(section, row, section)
  const dirty = !sameRow(row, saved)
  useLeaveWarning(dirty)

  const save = () => {
    setMsg('')
    const clean = trimRow(row)
    setRow(clean)
    if (!v.check(fields)) return setMsg(`Not saved. Fix the ${v.count === 1 ? 'highlighted field' : `${v.count} highlighted fields`} first.`)
    start(async () => {
      const res = await saveSectionAction(section, clean).catch(() => SERVER_DOWN)
      if (res.ok) {
        setSaved(clean)
        setIsCustom(true)
        v.reset()
        toast.push(true, 'Saved. The live site updates within a few seconds.')
        router.refresh()
      } else {
        setMsg(res.message ?? 'Could not save.')
        toast.push(false, 'Not saved.')
      }
    })
  }

  return (
    <>
      <div className={preview ? styles.splitEditor : undefined}>
        <form
          className={styles.card}
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <Inputs fields={fields} row={row} idPrefix={section} rules={v.rules} errors={v.shown} onBlurField={v.touch} set={(k, val) => setRow((r) => ({ ...r, [k]: val }))} />
          <button type="submit" hidden />
        </form>
        {preview && (
          <aside className={styles.previewCol} aria-label="Live preview">
            <span className={styles.eyebrow}>Live preview</span>
            {preview(row)}
            <span className={styles.hint}>How it appears in the footer and on the Contact page.</span>
          </aside>
        )}
      </div>
      <div className={styles.stickyBar}>
        {msg && (
          <p className={styles.loginAlert} role="alert" style={{ flexBasis: '100%' }}>
            {msg}
          </p>
        )}
        <button type="button" className={styles.btn} onClick={save} disabled={pending || !dirty}>
          {pending ? 'Saving…' : 'Save and publish'}
        </button>
        <button type="button" className={styles.btnGhost} onClick={() => (setRow(saved), v.reset(), setMsg(''))} disabled={pending || !dirty}>
          Undo changes
        </button>
        {dirty && !pending && <span className={styles.hint}>Unsaved changes</span>}
        {isCustom && (
          <button type="button" className={styles.linkBtn} style={{ marginLeft: 'auto' }} onClick={() => setAskReset(true)} disabled={pending}>
            Reset to defaults
          </button>
        )}
      </div>
      {askReset && (
        <ConfirmDialog
          title="Reset to the website defaults?"
          body="Your saved details for this section will be removed and the website will show its built-in defaults again."
          confirm="Reset section"
          danger
          onCancel={() => setAskReset(false)}
          onConfirm={() =>
            start(async () => {
              const res = await resetSectionAction(section).catch(() => SERVER_DOWN)
              setAskReset(false)
              toast.push(res.ok, res.message ?? '')
              if (res.ok) setTimeout(() => window.location.reload(), 600)
            })
          }
        />
      )}
      {toast.view}
    </>
  )
}
