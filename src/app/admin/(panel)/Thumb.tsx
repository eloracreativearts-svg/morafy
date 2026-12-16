'use client'

import { useEffect, useRef, useState } from 'react'
import { repairStoredUrl } from '@/lib/envUrl'
import styles from '../admin.module.css'

/** Admin image preview: a plain <img> (no image-host settings needed) with a neat placeholder when empty or broken. */
export function Thumb({
  src: raw,
  alt,
  className,
  onSize,
}: {
  src?: string
  alt: string
  className?: string
  /** Called with the image's real size in pixels once it loads. */
  onSize?: (w: number, h: number) => void
}) {
  const src = raw ? repairStoredUrl(raw) : raw
  const [broken, setBroken] = useState<string | null>(null)
  const img = useRef<HTMLImageElement>(null)
  // The image may finish loading before React attaches onLoad (cached or server-rendered), so check once mounted.
  useEffect(() => {
    const el = img.current
    if (el?.complete && el.naturalWidth) onSize?.(el.naturalWidth, el.naturalHeight)
  }, [src, onSize])
  if (!src) return <span className={`${styles.thumbBox} ${styles.thumbEmpty} ${className ?? ''}`}>No image</span>
  if (broken === src)
    return (
      <span className={`${styles.thumbBox} ${styles.thumbBroken} ${className ?? ''}`} title="This image can’t be shown">
        Can’t show image
      </span>
    )
  return (
    // eslint-disable-next-line @next/next/no-img-element -- admin preview of any uploaded URL
    <img ref={img} className={`${styles.thumbBox} ${className ?? ''}`} src={src} alt={alt} loading="lazy" decoding="async" onError={() => setBroken(src)}
      onLoad={(e) => onSize?.(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
    />
  )
}
