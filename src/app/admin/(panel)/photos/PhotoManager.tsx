'use client'

import { actionFailed } from '@/lib/client/actionError'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { setPhotoAction } from '../../actions'
import { ImageUploader } from '../ImageUploader'
import styles from '../../admin.module.css'
import { pageList, rangeText } from '../Pager'

export type Slot = { key: string; group: string; name: string; uploaded: string; reference: string }
type Status = 'uploaded' | 'reference' | 'empty'

const PAGE_SIZES = [10, 20, 50]
const STATUS_LABEL: Record<Status, string> = { uploaded: 'Uploaded', reference: 'Sample photo', empty: 'Needs photo' }

const statusOf = (url: string, s: Slot): Status => (url ? 'uploaded' : s.reference ? 'reference' : 'empty')

function savePhoto(slot: Slot, setUrl: (u: string) => void) {
  return async (u: string) => {
    const res = await setPhotoAction(slot.key, u || null).catch(actionFailed)
    if (!res.ok) return res.message ?? 'Could not save.'
    setUrl(u)
    return null
  }
}

/** Side panel for one photo: large preview, where it appears, upload/replace/remove. Changes save straight away. */
function PhotoPanel({ slot, url, setUrl, onClose }: { slot: Slot; url: string; setUrl: (u: string) => void; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    panel.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus()
    }
  }, [onClose])
  return (
    <div className={styles.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="photo-title">
        <header className={styles.drawerHead}>
          <div>
            <span className={styles.eyebrow}>Edit photo</span>
            <h2 id="photo-title" className={styles.drawerTitle}>
              {slot.name}
            </h2>
          </div>
          <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className={styles.drawerBody}>
          <p className={styles.hint} style={{ margin: 0 }}>
            Appears on the website in: <strong>{slot.group}</strong>
          </p>
          <ImageUploader label={`photo for ${slot.name}`} hint={slot.key} value={url} fallback={slot.reference} onChange={savePhoto(slot, setUrl)} />
          <p className={styles.hint} style={{ margin: 0 }}>
            Changes are saved and published as soon as the upload finishes.
          </p>
        </div>
        <footer className={styles.drawerFoot}>
          <div className={styles.actions}>
            <button type="button" className={styles.btn} onClick={onClose}>
              Done
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}

function Row({ slot, index, url, setUrl, onEdit }: { slot: Slot; index: number; url: string; setUrl: (u: string) => void; onEdit: () => void }) {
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
          onChange={savePhoto(slot, setUrl)}
        />
      </td>
      <td data-label="Position">
        <strong className={styles.tName}>{slot.name}</strong>
      </td>
      <td data-label="Section">{slot.group}</td>
      <td data-label="Status">
        <span className={status === 'uploaded' ? styles.ok : status === 'reference' ? styles.warn : styles.bad}>{STATUS_LABEL[status]}</span>
      </td>
      <td data-label="Actions">
        <button type="button" className={styles.btnSmall} onClick={onEdit} aria-label={`Edit photo for ${slot.name}`}>
          Edit
        </button>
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
  const [editing, setEditing] = useState<string | null>(null)
  const closeEdit = useCallback(() => setEditing(null), [])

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
      <p className={styles.photoHint}>Click Upload photo, Replace or Edit on any photo to change it.</p>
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
              <th scope="col">
                <span className={styles.srOnly}>Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => (
              <Row
                key={s.key}
                slot={s}
                index={start + i + 1}
                url={urls[s.key]}
                setUrl={(u) => setUrls((m) => ({ ...m, [s.key]: u }))}
                onEdit={() => setEditing(s.key)}
              />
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
      {editing &&
        (() => {
          const slot = slots.find((x) => x.key === editing)
          return slot ? (
            <PhotoPanel slot={slot} url={urls[slot.key]} setUrl={(u) => setUrls((m) => ({ ...m, [slot.key]: u }))} onClose={closeEdit} />
          ) : null
        })()}
    </div>
  )
}
