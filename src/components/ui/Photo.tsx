'use client'

import Image from 'next/image'
import demoImages from '@/content/demoImages.json'
import { useContent } from '@/content/ContentProvider'
import styles from './Photo.module.css'

type DemoImage = { query: string; src?: string; credit?: string }
const DEMO = process.env.NEXT_PUBLIC_DEMO_IMAGES === 'true'
const demo = demoImages as Record<string, DemoImage>

type PhotoProps = {
  /** Description of the authentic photograph required. Shown on the placeholder and used as alt text. */
  brief: string
  src?: string
  alt?: string
  /** CSS aspect-ratio, e.g. "4 / 5". Omit to fill the parent. */
  ratio?: string
  tone?: 'wine' | 'burgundy' | 'ivory' | 'charcoal'
  priority?: boolean
  sizes?: string
  className?: string
  /** Zoom subtly when an ancestor with `.photo-hover` is hovered. */
  zoom?: boolean
  label?: string
  /** Where the placeholder caption sits — use 'top-right' when text overlays the image. */
  captionAt?: 'bottom' | 'top-right'
  /** Slot key used to look up a reference image when demo mode is on (see src/content/demoImages.json). */
  slot?: string
  /** Laser-cut frame: chamfered corners with a champagne hairline. Turn off for full-bleed backgrounds. */
  cut?: boolean
}

/**
 * Renders a real photograph when `src` is supplied, otherwise a clearly labelled,
 * art-directed placeholder describing the authentic MORAFY photography required.
 */
export function Photo({
  brief,
  src,
  alt,
  ratio,
  tone = 'wine',
  priority,
  sizes = '(min-width: 1024px) 50vw, 100vw',
  className,
  zoom = true,
  label = 'Photography required',
  captionAt = 'bottom',
  slot,
  cut = true,
}: PhotoProps) {
  // Photos uploaded in the admin portal take precedence over demo reference images.
  const { photos } = useContent()
  src = src || (slot ? photos[slot] : undefined) || undefined
  // Demo mode: fill empty slots with clearly tagged reference photography for client presentations.
  const ref = !src && DEMO && slot ? demo[slot] : undefined
  const demoSrc = ref?.src
  const style = ratio ? { aspectRatio: ratio } : { position: 'absolute' as const, inset: 0 }
  return (
    <div className={`${styles.frame} ${styles[tone]} ${zoom ? styles.zoom : ''} ${captionAt === 'top-right' ? styles.captionTop : ''} ${cut ? 'laser-cut' : ''} ${className ?? ''}`} style={style}>
      {src ? (
        <Image src={src} alt={alt ?? brief} fill sizes={sizes} priority={priority} className={styles.img} />
      ) : demoSrc ? (
        <>
          <Image src={demoSrc} alt={`Reference image (not MORAFY work): ${brief}`} fill sizes={sizes} priority={priority} className={styles.img} />
          <span className={styles.refTag} title={ref?.credit ? `Reference image — ${ref.credit}` : 'Reference image'}>
            Reference image{ref?.credit ? ` · ${ref.credit}` : ''}
          </span>
        </>
      ) : (
        <div className={styles.placeholder} role="img" aria-label={`Placeholder — ${label.toLowerCase()}: ${brief}`}>
          <div className={styles.texture} aria-hidden="true" />
          <span className={`${styles.crop} ${styles.tl}`} aria-hidden="true" />
          <span className={`${styles.crop} ${styles.tr}`} aria-hidden="true" />
          <span className={`${styles.crop} ${styles.bl}`} aria-hidden="true" />
          <span className={`${styles.crop} ${styles.br}`} aria-hidden="true" />
          <div className={styles.caption} aria-hidden="true">
            <span className={styles.tag}>{label}</span>
            <span className={styles.brief}>{brief}</span>
          </div>
        </div>
      )}
    </div>
  )
}
