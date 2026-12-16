'use client'

import { useState } from 'react'
import { repairStoredUrl } from '@/lib/envUrl'
import styles from '../admin.module.css'

/** Admin image preview: a plain <img> (no image-host settings needed) with a neat placeholder when empty or broken. */
export function Thumb({ src: raw, alt, className }: { src?: string; alt: string; className?: string }) {
  const src = raw ? repairStoredUrl(raw) : raw
  const [broken, setBroken] = useState<string | null>(null)
  if (!src) return <span className={`${styles.thumbBox} ${styles.thumbEmpty} ${className ?? ''}`}>No image</span>
  if (broken === src)
    return (
      <span className={`${styles.thumbBox} ${styles.thumbBroken} ${className ?? ''}`} title="This image can’t be shown">
        Can’t show image
      </span>
    )
  return (
    // eslint-disable-next-line @next/next/no-img-element -- admin preview of any uploaded URL
    <img className={`${styles.thumbBox} ${className ?? ''}`} src={src} alt={alt} loading="lazy" decoding="async" onError={() => setBroken(src)} />
  )
}
