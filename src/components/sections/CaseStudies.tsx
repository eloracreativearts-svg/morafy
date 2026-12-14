import { Reveal } from '@/components/motion/Reveal'
import { Photo } from '@/components/ui/Photo'
import { Pending } from '@/components/ui/Pending'
import { getContent } from '@/lib/server/cms'
import styles from './CaseStudies.module.css'

/** Full-width signature projects: one large image, then brief, materials and outcome. */
export async function CaseStudies() {
  const { caseStudies } = await getContent()
  return (
    <div className={styles.list}>
      {caseStudies.map((c, i) => (
        <article key={i} className={`${styles.study} ${i % 2 ? styles.flip : ''}`} aria-labelledby={`case-${i + 1}-title`}>
          <Reveal className={`${styles.media} photo-hover`}>
            <Photo
              slot={`case-${i + 1}`}
              brief={c.photo.brief}
              src={c.photo.src}
              tone={i % 2 ? 'wine' : 'burgundy'}
              ratio="16 / 9"
              sizes="(min-width: 1024px) 66vw, 100vw"
              label="Signature project photography required"
            />
          </Reveal>
          <Reveal delay={0.1} className={styles.text}>
            <p className={styles.index}>
              <span className="numeral">{String(i + 1).padStart(2, '0')}</span>
              <span>{c.category}</span>
            </p>
            <h3 id={`case-${i + 1}-title`} className={`display display-2 ${styles.title}`}>
              {c.title ?? <em>Signature project</em>}
              {c.isSample && <span className="sample-tag">Sample</span>}
            </h3>
            {c.location && <p className={styles.location}>{c.location}</p>}
            <dl className={styles.facts}>
              {(
                [
                  ['Brief', c.brief],
                  ['Materials', c.materials],
                  ['Outcome', c.outcome],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value ?? <Pending>To be supplied by MORAFY</Pending>}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </article>
      ))}
    </div>
  )
}
