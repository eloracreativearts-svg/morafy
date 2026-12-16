'use client'

import { useMemo, useRef, useState } from 'react'
import { setPhotoAction, uploadImageAction } from '../../actions'
import styles from '../../admin.module.css'
import { pageList, rangeText } from '../Pager'

export type Slot = { key: string; group: string; name: string; uploaded: string; reference: string }
type Status = 'uploaded' | 'reference' | 'empty'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const PAGE_SIZES = [10, 20, 50]
const STATUS_LABEL: Record<Status, string> = { uploaded: 'MORAFY photo', reference: 'Demo reference', empty: 'Empty' }

const statusOf = (url: string, s: Slot): Status => (url ? 'uploaded' : s.reference ? 'reference' : 'empty')

function Row({ slot, index, url, setUrl }: { slot: Slot; index: number; url: string; setUrl: (u: string) => void }) {
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const shown = url || slot.reference
  const status = statusOf(url, slot)

  async function upload(file: File) {
    setMsg(null)
    if (!IMAGE_TYPES.includes(file.type)) return setMsg({ ok: false, text: 'Use a JPG, PNG, WebP or AVIF image.' })
    if (file.size > 4 * 1024 * 1024) return setMsg({ ok: false, text: `This image is ${(file.size / 1024 / 1024).toFixed(1)} MB; the limit is 4 MB.` })
    setBusy(true)
    const fd = new FormData()
    fd.set('file', file)
    fd.set('hint', slot.key)
    try {
      const up = await uploadImageAction(fd)
      if (!up.ok || !up.url) return setMsg({ ok: false, text: up.message ?? 'Upload failed.' })
      const res = await setPhotoAction(slot.key, up.url)
      if (res.ok) setUrl(up.url)
      setMsg({ ok: res.ok, text: res.message ?? '' })
    } catch {
      setMsg({ ok: false, text: 'Upload failed. Check your connection and try again.' })
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!window.confirm(`Remove the photo for “${slot.name}” from the website?`)) return
    setBusy(true)
    try {
      const res = await setPhotoAction(slot.key, null)
      if (res.ok) setUrl('')
      setMsg({ ok: res.ok, text: res.message ?? '' })
    } catch {
      setMsg({ ok: false, text: 'Could not remove. Try again.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <tr>
      <td className={styles.tdNum} data-label="#">
        {index}
      </td>
      <td data-label="Preview">
        {shown ? (
          <a href={shown} target="_blank" rel="noreferrer" className={styles.tThumb} style={{ backgroundImage: `url("${shown}")` }} aria-label={`Open full image for ${slot.name}`} />
        ) : (
          <span className={`${styles.tThumb} ${styles.tThumbEmpty}`}>No image</span>
        )}
      </td>
      <td data-label="Position">
        <strong className={styles.tName}>{slot.name}</strong>
        <span className={styles.tKey}>{slot.key}</span>
      </td>
      <td data-label="Section">{slot.group}</td>
      <td data-label="Status">
        <span className={status === 'uploaded' ? styles.ok : status === 'reference' ? styles.warn : styles.bad}>{STATUS_LABEL[status]}</span>
      </td>
      <td data-label="Actions">
        <div className={styles.tActions}>
          <button type="button" className={styles.btnSmall} disabled={busy} onClick={() => input.current?.click()}>
            {busy ? 'Working…' : url ? 'Replace' : 'Upload'}
          </button>
          {url && (
            <button type="button" className={styles.btnDanger} style={{ padding: '0.35rem 0.7rem', fontSize: 12 }} disabled={busy} onClick={remove}>
              Remove
            </button>
          )}
        </div>
        <input
          ref={input}
          className={styles.hiddenInput}
          type="file"
          tabIndex={-1}
          accept={IMAGE_TYPES.join(',')}
          aria-label={`Upload photo for ${slot.name}`}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) upload(f)
            e.target.value = ''
          }}
        />
        {msg && (
          <span className={msg.ok ? styles.tMsgOk : styles.tMsgErr} role={msg.ok ? 'status' : 'alert'}>
            {msg.text}
          </span>
        )}
      </td>
    </tr>
  )
}

export function PhotoManager({ slots }: { slots: Slot[] }) {
  const [urls, setUrls] = useState<Record<string, string>>(() => Object.fromEntries(slots.map((s) => [s.key, s.uploaded])))
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [status, setStatus] = useState<'' | Status>('')
  const [size, setSize] = useState(10)
  const [page, setPage] = useState(1)
  const tableRef = useRef<HTMLDivElement>(null)

  const groups = useMemo(() => [...new Set(slots.map((s) => s.group))], [slots])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return slots.filter(
      (s) =>
        (!group || s.group === group) &&
        (!status || statusOf(urls[s.key], s) === status) &&
        (!q || s.name.toLowerCase().includes(q) || s.key.includes(q) || s.group.toLowerCase().includes(q)),
    )
  }, [slots, query, group, status, urls])

  const pages = Math.max(1, Math.ceil(filtered.length / size))
  const current = Math.min(page, pages)
  const start = (current - 1) * size
  const rows = filtered.slice(start, start + size)
  const uploadedCount = slots.filter((s) => urls[s.key]).length

  const go = (p: number) => {
    setPage(p)
    tableRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
  const resetTo1 = <T,>(fn: (v: T) => void) => (v: T) => (fn(v), setPage(1))

  return (
    <div ref={tableRef} className={styles.tWrap}>
      <div className={styles.tToolbar}>
        <label className={styles.tSearch}>
          <span className={styles.srOnly}>Search photos</span>
          <input className={styles.input} type="search" placeholder="Search by name or section…" value={query} onChange={(e) => resetTo1(setQuery)(e.target.value)} />
        </label>
        <label>
          <span className={styles.srOnly}>Section</span>
          <select className={styles.select} value={group} onChange={(e) => resetTo1(setGroup)(e.target.value)}>
            <option value="">All sections</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label>
          <span className={styles.srOnly}>Status</span>
          <select className={styles.select} value={status} onChange={(e) => resetTo1(setStatus)(e.target.value as '' | Status)}>
            <option value="">All statuses</option>
            {(Object.keys(STATUS_LABEL) as Status[]).map((k) => (
              <option key={k} value={k}>
                {STATUS_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        <span className={styles.tCount}>
          {uploadedCount} of {slots.length} uploaded
        </span>
      </div>

      <div className={styles.tScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Preview</th>
              <th scope="col">Position</th>
              <th scope="col">Section</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => (
              <Row key={s.key} slot={s} index={start + i + 1} url={urls[s.key]} setUrl={(u) => setUrls((m) => ({ ...m, [s.key]: u }))} />
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className={styles.tEmpty}>
                  No photos match. Clear the search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <nav className={styles.tPager} aria-label="Photo pages">
        <span className={styles.tRange}>
          {rangeText(start, size, filtered.length)}
        </span>
        <div className={styles.tPages}>
          <button type="button" className={styles.btnSmall} disabled={current === 1} onClick={() => go(current - 1)} aria-label="Previous page">
            ‹ Prev
          </button>
          {pageList(current, pages).map((p, i) =>
            p === '…' ? (
              <span key={`gap${i}`} className={styles.tGap} aria-hidden="true">
                …
              </span>
            ) : (
              <button
                type="button"
                key={p}
                className={`${styles.btnSmall} ${p === current ? styles.tPageOn : ''}`}
                aria-current={p === current ? 'page' : undefined}
                aria-label={`Page ${p}`}
                onClick={() => go(p)}
              >
                {p}
              </button>
            ),
          )}
          <button type="button" className={styles.btnSmall} disabled={current === pages} onClick={() => go(current + 1)} aria-label="Next page">
            Next ›
          </button>
        </div>
        <label className={styles.tSize}>
          Rows per page
          <select className={styles.select} value={size} onChange={(e) => resetTo1(setSize)(Number(e.target.value))}>
            {PAGE_SIZES.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </nav>
    </div>
  )
}
