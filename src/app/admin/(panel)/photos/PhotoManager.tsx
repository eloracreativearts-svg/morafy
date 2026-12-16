'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { setPhotoAction } from '../../actions'
import { ImageUploader } from '../ImageUploader'
import styles from '../../admin.module.css'
import { pageList, rangeText } from '../Pager'

export type Slot = { key: string; group: string; name: string; uploaded: string; reference: string }
type Status = 'uploaded' | 'reference' | 'empty'

const PAGE_SIZES = [10, 20, 50]
const STATUS_LABEL: Record<Status, string> = { uploaded: 'Uploaded', reference: 'Sample photo', empty: 'Needs photo' }

const statusOf = (url: string, s: Slot): Status => (url ? 'uploaded' : s.reference ? 'reference' : 'empty')

function Row({ slot, index, url, setUrl }: { slot: Slot; index: number; url: string; setUrl: (u: string) => void }) {
  const status = statusOf(url, slot)
  return (
    <tr>
      <td className={styles.tdNum} data-label="#">
        {index}
      </td>
      <td data-label="Image">
        <ImageUploader
          compact
          label={`photo for ${slot.name}`}
          hint={slot.key}
          value={url}
          fallback={slot.reference}
          onChange={async (u) => {
            const res = await setPhotoAction(slot.key, u || null).catch(() => ({ ok: false, message: 'Could not save. Check your connection and try again.' }))
            if (!res.ok) return res.message ?? 'Could not save.'
            setUrl(u)
            return null
          }}
        />
      </td>
      <td data-label="Position">
        <strong className={styles.tName}>{slot.name}</strong>
      </td>
      <td data-label="Section">{slot.group}</td>
      <td data-label="Status">
        <span className={status === 'uploaded' ? styles.ok : status === 'reference' ? styles.warn : styles.bad}>{STATUS_LABEL[status]}</span>
      </td>
    </tr>
  )
}

export function PhotoManager({ slots }: { slots: Slot[] }) {
  const [urls, setUrls] = useState<Record<string, string>>(() => Object.fromEntries(slots.map((s) => [s.key, s.uploaded])))
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [status, setStatus] = useState<'' | 'missing' | Status>('')
  // The dashboard links here with ?status=empty to list the photos still needed.
  useEffect(() => {
    const st = new URL(window.location.href).searchParams.get('status')
    if (st === 'missing' || st === 'empty' || st === 'reference' || st === 'uploaded') setStatus(st)
  }, [])
  const [size, setSize] = useState(10)
  const [page, setPage] = useState(1)
  const tableRef = useRef<HTMLDivElement>(null)

  const groups = useMemo(() => [...new Set(slots.map((s) => s.group))], [slots])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return slots.filter(
      (s) =>
        (!group || s.group === group) &&
        (!status || (status === 'missing' ? statusOf(urls[s.key], s) !== 'uploaded' : statusOf(urls[s.key], s) === status)) &&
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
          <input className={styles.input} type="search" placeholder="Search photos…" value={query} onChange={(e) => resetTo1(setQuery)(e.target.value)} />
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
          <select className={styles.select} value={status} onChange={(e) => resetTo1(setStatus)(e.target.value as '' | 'missing' | Status)}>
            <option value="">All statuses</option>
            <option value="missing">Not uploaded yet</option>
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
              <th scope="col">Image</th>
              <th scope="col">Position</th>
              <th scope="col">Section</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => (
              <Row key={s.key} slot={s} index={start + i + 1} url={urls[s.key]} setUrl={(u) => setUrls((m) => ({ ...m, [s.key]: u }))} />
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className={styles.tEmpty}>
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
