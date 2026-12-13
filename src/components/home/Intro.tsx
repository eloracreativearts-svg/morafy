import Link from 'next/link'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { Parallax } from '@/components/motion/Parallax'
import { Photo } from '@/components/ui/Photo'
import { intro, services } from '@/content/site'
import styles from './Intro.module.css'

export function Intro() {
  return (
    <section className={`section theme-ivory texture-grain ${styles.intro}`} aria-labelledby="intro-title">
      <div className="container">
        <div className={styles.head}>
          <Reveal>
            <p className="eyebrow">01 — The company</p>
          </Reveal>
          <SplitHeading
            id="intro-title"
            className={`display display-1 ${styles.title}`}
            lines={['Where vision', <em key="m">meets</em>, 'craftsmanship.']}
          />
        </div>

        <div className={styles.body}>
          <div className={styles.figure}>
            <Parallax offset={50} className={styles.parallax} cut>
              <Photo
                cut={false}
                slot="intro"
                brief="Wide view of the MORAFY production floor — printers, fabrication benches and team at work."
                tone="wine"
                sizes="(min-width: 1024px) 55vw, 100vw"
              />
            </Parallax>
            <span className={styles.figNum} aria-hidden="true">
              (01)
            </span>
          </div>

          <div className={styles.text}>
            <Reveal className="prose">
              <p className={styles.first}>{intro.paragraphs[0]}</p>
              <p className="body-muted">{intro.paragraphs[1]}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <Link href="/about" className="link-underline">
                About MORAFY <span aria-hidden="true">→</span>
              </Link>
            </Reveal>

            <Stagger as="ol" className={styles.disciplines} role="list">
              {services.map((s) => (
                <StaggerItem as="li" key={s.slug} className={styles.discipline}>
                  <span className="numeral">{s.number}</span>
                  <span>{s.shortTitle}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  )
}
