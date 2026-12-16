'use client'

import { useCallback, useEffect, useId, useRef, useState, type DragEvent } from 'react'
import { IMAGE_ACCEPT, imageFileError } from '@/lib/imageRules'
import { Thumb } from './Thumb'
import styles from '../admin.module.css'

type Status = { kind: 'idle' } | { kind: 'uploading'; pct: number } | { kind: 'saving' } | { kind: 'error'; text: string } | { kind: 'done'; text: string }

/** Sends the file with XMLHttpRequest so the progress bar can follow the upload. */
function send(file: File, hint: string, onProgress: (pct: number) => void): Promise<{ ok: boolean; url?: string; message?: string }> {
  return new Promise((resolve) => {
    const fd = new FormData()
    fd.set('file', file)
    fd.set('hint', hint)
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/admin/upload')
    xhr.responseType = 'json'
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => {
      const body = xhr.response as { ok?: boolean; url?: string; message?: string } | null
      if (xhr.status === 413) return resolve({ ok: false, message: 'This image is too large. The limit is 4 MB.' })
      resolve(body && typeof body === 'object' ? { ok: Boolean(body.ok), url: body.url, message: body.message } : { ok: false, message: 'Upload failed. Please try again.' })
    }
    xhr.onerror = () => resolve({ ok: false, message: 'Upload failed. Check your connection and try again.' })
    xhr.send(fd)
  })
}

/**
 * Image field: drag and drop or click to choose, instant preview, progress bar,
 * Replace / Remove / View full size. `onChange` receives the uploaded image's URL
 * (or '' when removed); return an error message from it to undo the change.
 */
export function ImageUploader({
  value,
  onChange,
  hint = 'image',
  label,
  compact = false,
  id,
  fallback,
}: {
  value: string
  onChange: (url: string) => void | string | null | Promise<void | string | null>
  hint?: string
  /** Accessible name, e.g. “Photo for Home: hero”. */
  label: string
  compact?: boolean
  id?: string
  /** Sample image shown (faded, tagged) while nothing has been uploaded. */
  fallback?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [size, setSize] = useState('')
  const showSize = useCallback((w: number, h: number) => setSize(w && h ? `${w} × ${h} px` : ''), [])
  const [over, setOver] = useState(false)
  const [viewing, setViewing] = useState(false)
  const [askRemove, setAskRemove] = useState(false)
  const statusId = useId()
  const busy = status.kind === 'uploading' || status.kind === 'saving'
  const own = preview ?? value
  const shown = own || fallback || ''
  const isFallback = !own && Boolean(fallback)

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])
  useEffect(() => {
    if (status.kind !== 'done') return
    const t = setTimeout(() => setStatus({ kind: 'idle' }), 3500)
    return () => clearTimeout(t)
  }, [status])

  async function pick(file: File | undefined) {
    if (!file || busy) return
    const problem = imageFileError(file)
    if (problem) return setStatus({ kind: 'error', text: problem })
    const local = URL.createObjectURL(file)
    setPreview(local)
    setStatus({ kind: 'uploading', pct: 0 })
    const res = await send(file, hint, (pct) => setStatus({ kind: 'uploading', pct }))
    if (!res.ok || !res.url) {
      setPreview(null)
      return setStatus({ kind: 'error', text: res.message ?? 'Upload failed. Please try again.' })
    }
    setStatus({ kind: 'saving' })
    const err = await onChange(res.url)
    setPreview(null)
    setStatus(err ? { kind: 'error', text: err } : { kind: 'done', text: value ? 'Image replaced.' : 'Image uploaded.' })
  }

  async function remove() {
    setAskRemove(false)
    setStatus({ kind: 'saving' })
    const err = await onChange('')
    setStatus(err ? { kind: 'error', text: err } : { kind: 'done', text: 'Image removed.' })
  }

  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    pick(e.dataTransfer.files?.[0])
  }

  const message =
    status.kind === 'uploading'
      ? `Uploading… ${status.pct}%`
      : status.kind === 'saving'
        ? 'Saving…'
        : status.kind === 'error' || status.kind === 'done'
          ? status.text
          : compact
            ? ''
            : 'Drag an image here or choose one. JPG, PNG, WebP or AVIF, up to 4 MB.'

  return (
    <div className={`${styles.up} ${compact ? styles.upCompact : ''}`}>
      <div
        className={`${styles.upZone} ${over ? styles.upOver : ''} ${shown ? styles.upHas : ''}`}
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
      >
        {shown ? (
          <button
            type="button"
            className={`${styles.upImg} ${isFallback ? styles.upSample : ''}`}
            onClick={() => setViewing(true)}
            aria-label={`View ${isFallback ? 'sample ' : ''}${label} full size`}
            disabled={busy}
          >
            <Thumb src={shown} alt="" className={styles.upThumb} onSize={showSize} />
          </button>
        ) : (
          <button type="button" id={id} className={styles.upEmpty} onClick={() => input.current?.click()} disabled={busy} aria-describedby={statusId}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
            </svg>
            <span>{compact ? 'Add' : 'Choose image'}</span>
          </button>
        )}
        {shown && !busy && !compact && (
          <div className={styles.upHover}>
            <button type="button" id={id} className={styles.upChip} onClick={() => input.current?.click()} aria-label={`${isFallback ? 'Upload' : 'Replace'} ${label}`} title={isFallback ? 'Upload' : 'Replace'}>
              {compact ? (isFallback ? '⤒' : '↻') : isFallback ? 'Upload' : 'Replace'}
            </button>
            {!isFallback && (
              <button type="button" className={styles.upChip} onClick={() => setAskRemove(true)} aria-label={`Remove ${label}`} title="Remove">
                {compact ? '×' : 'Remove'}
              </button>
            )}
          </div>
        )}
        {isFallback && !busy && <span className={styles.upTag}>Sample</span>}
        {busy && (
          <div className={styles.upBusy} aria-hidden="true">
            <span className={styles.spinner} />
            <span className={styles.upBar}>
              <span style={{ width: `${status.kind === 'uploading' ? status.pct : 100}%` }} />
            </span>
          </div>
        )}
      </div>
      {compact && (
        <div className={styles.upActions}>
          <button
            type="button"
            id={shown ? id : undefined}
            className={styles.upAction}
            onClick={() => input.current?.click()}
            disabled={busy}
            aria-label={`${own ? 'Replace' : 'Upload'} ${label}`}
          >
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
            </svg>
            {own ? 'Replace' : 'Upload photo'}
          </button>
          {own && (
            <button type="button" className={`${styles.upAction} ${styles.upActionQuiet}`} onClick={() => setAskRemove(true)} disabled={busy} aria-label={`Remove ${label}`}>
              Remove
            </button>
          )}
        </div>
      )}
      <input
        ref={input}
        className={styles.hiddenInput}
        type="file"
        accept={IMAGE_ACCEPT}
        tabIndex={-1}
        aria-label={`Upload ${label}`}
        onChange={(e) => {
          pick(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {!compact && shown && size && !busy && <span className={styles.upSize}>{isFallback ? `Sample · ${size}` : size}</span>}
      <span
        id={statusId}
        className={status.kind === 'error' ? styles.upErr : status.kind === 'done' ? styles.upOk : styles.hint}
        role={status.kind === 'error' ? 'alert' : 'status'}
        aria-live="polite"
      >
        {message}
      </span>
      {askRemove && (
        <div className={styles.upConfirm} role="group" aria-label="Confirm remove">
          <span>Remove this image?</span>
          <button type="button" className={`${styles.btnSmall} ${styles.btnSmallDanger}`} onClick={remove} autoFocus>
            Remove
          </button>
          <button type="button" className={styles.btnSmall} onClick={() => setAskRemove(false)}>
            Keep
          </button>
        </div>
      )}
      {viewing && shown && <Lightbox src={shown} label={label} onClose={() => setViewing(false)} />}
    </div>
  )
}

function Lightbox({ src, label, onClose }: { src: string; label: string; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    close.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') (e.stopImmediatePropagation(), onClose())
      if (e.key === 'Tab') (e.preventDefault(), close.current?.focus())
    }
    window.addEventListener('keydown', key, true)
    return () => (window.removeEventListener('keydown', key, true), back?.focus?.())
  }, [onClose])
  return (
    <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={`${label}, full size`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {/* eslint-disable-next-line @next/next/no-img-element -- any uploaded URL, shown at its own size */}
      <img src={src} alt={label} />
      <button ref={close} type="button" className={styles.lightboxClose} onClick={onClose} aria-label="Close full-size view">
        ×
      </button>
    </div>
  )
}
