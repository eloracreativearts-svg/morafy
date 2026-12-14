'use client'

import { useMemo, useRef, useState } from 'react'
import { setPhotoAction, uploadImageAction } from '../../actions'
import styles from '../../admin.module.css'

export type Slot = { key: string; group: string; name: string; uploaded: string; reference: string }

function SlotCard({ slot }: { slot: Slot }) {
  const [url, setUrl] = useState(slot.uploaded)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const shown = url || slot.reference

  async function upload(file: File) {
    setBusy(true)
    setMsg(null)
    const fd = new FormData()
    fd.set('file', file)
    fd.set('hint', slot.key)
    const up = await uploadImageAction(fd)
    if (!up.ok || !up.url) {
      setBusy(false)
      setMsg({ ok: false, text: up.message ?? 'Upload failed.' })
      return
    }
    const res = await setPhotoAction(slot.key, up.url)
    setBusy(false)
    if (res.ok) setUrl(up.url)
    setMsg({ ok: res.ok, text: res.message ?? '' })
  }

  async function remove() {
    if (!window.confirm('Remove this photo from the website?')) return
    setBusy(true)
    const res = await setPhotoAction(slot.key, null)
    setBusy(false)
    if (res.ok) setUrl('')
    setMsg({ ok: res.ok, text: res.message ?? '' })
  }

  return (
    <div className={styles.photoCard}>
      <div className={styles.photoImg} style={shown ? { backgroundImage: `url("${shown}")` } : undefined}>
        {!shown && 'Placeholder'}
        <span className={`${styles.photoTag} ${url ? styles.ok : slot.reference ? styles.warn : styles.bad}`}>
          {url ? 'MORAFY photo' : slot.reference ? 'Demo reference' : 'Empty'}
        </span>
      </div>
      <div className={styles.photoBody}>
        <span className={styles.photoName}>{slot.name}</span>
        <div className={styles.actions}>
          <button type="button" className={styles.btnSmall} disabled={busy} onClick={() => input.current?.click()}>
            {busy ? 'Working…' : url ? 'Replace' : 'Upload'}
          </button>
          {url && (
            <button type="button" className={styles.btnSmall} disabled={busy} onClick={remove}>
              Remove
            </button>
          )}
        </div>
        <input
          ref={input}
          className={styles.hiddenInput}
          type="file"
          tabIndex={-1}
          accept="image/jpeg,image/png,image/webp,image/avif"
          aria-label={`Upload photo for ${slot.name}`}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) upload(f)
            e.target.value = ''
          }}
        />
        {msg && <span className={msg.ok ? styles.msgOk : styles.msgErr}>{msg.text}</span>}
      </div>
    </div>
  )
}

export function PhotoManager({ slots }: { slots: Slot[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, Slot[]>()
    for (const s of slots) m.set(s.group, [...(m.get(s.group) ?? []), s])
    return [...m.entries()]
  }, [slots])
  return (
    <>
      {groups.map(([group, items]) => (
        <section key={group} style={{ marginBottom: '2rem' }}>
          <h2 className={styles.photoGroup} style={{ margin: '0 0 0.75rem' }}>
            {group} · {items.filter((i) => i.uploaded).length}/{items.length} uploaded
          </h2>
          <div className={styles.photoGrid}>
            {items.map((s) => (
              <SlotCard key={s.key} slot={s} />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
