import { PageHero } from '@/components/layout/PageHero'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { getContent } from '@/lib/server/cms'
import { pageMetadata } from '@/lib/seo'
import { ApplyForm } from './ApplyForm'
import styles from './careers.module.css'

export const metadata = pageMetadata({
  title: 'Careers',
  description:
    'Join MORAFY PRIVATE LIMITED in Jodhpur. Current openings in signage production, fabrication, design and installation, and how to apply.',
  path: '/careers',
})

export default async function CareersPage() {
  const { jobs, jobsAreSample } = await getContent()
  return (
    <>
      <PageHero
        eyebrow="Careers"
        lines={['Build brands', <em key="w">with us.</em>]}
        lede="We are always looking for skilled people who care about craft: designers, fabricators, machine operators and installers."
        index="(J)"
        photo={{ slot: 'careers-bg', brief: 'MORAFY team at work in the Jodhpur workshop. Wide landscape, warm and genuine.' }}
      />

      <section className="section theme-ivory texture-grain" aria-labelledby="openings-title">
        <div className={`container ${styles.layout}`}>
          <div className={styles.aside}>
            <Reveal>
              <p className="eyebrow">Job openings</p>
            </Reveal>
            <SplitHeading
              id="openings-title"
              className="display display-1"
              lines={['Current', <em key="o" style={{ color: 'var(--c-accent)' }}>openings.</em>]}
            />
            <Reveal delay={0.1}>
              <p className="body-muted prose">
                Don’t see your role? Send a general application and we’ll keep your CV on file for future openings.
              </p>
            </Reveal>
          </div>

          <div>
            {jobs.length === 0 ? (
              <p className={styles.empty}>There are no open positions right now. General applications are always welcome.</p>
            ) : (
              <ul className={styles.jobs} role="list">
                {jobs.map((j) => (
                  <li key={j.slug} className={styles.job}>
                    <details className={styles.details}>
                      <summary className={styles.summary}>
                        <span className={styles.jobTitle}>
                          {j.title}
                          {jobsAreSample && <span className="sample-tag">Sample</span>}
                        </span>
                        <span className={styles.meta}>
                          <span>{j.department}</span>
                          <span>{j.location}</span>
                          <span>{j.type}</span>
                          <span>{j.experience}</span>
                          {j.closes && <span>Apply by {new Date(`${j.closes}T00:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}</span>}
                        </span>
                        <span className={styles.toggle} aria-hidden="true" />
                      </summary>
                      <div className={styles.body}>
                        <p>{j.summary}</p>
                        {j.responsibilities.length > 0 && (
                          <ul className={styles.resp}>
                            {j.responsibilities.map((r) => (
                              <li key={r}>{r}</li>
                            ))}
                          </ul>
                        )}
                        <a className="btn" href={`?position=${encodeURIComponent(j.title)}#apply`}>
                          Apply for this role <span className="btn-arrow" aria-hidden="true">→</span>
                        </a>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section id="apply" className="section theme-ivory-deep" aria-labelledby="apply-title">
        <div className={`container ${styles.layout}`}>
          <div className={styles.aside}>
            <Reveal>
              <p className="eyebrow">Apply</p>
            </Reveal>
            <h2 id="apply-title" className="display display-2">
              Send your <em style={{ color: 'var(--c-accent)' }}>application.</em>
            </h2>
            <p className="body-muted">Attach your CV as a PDF or Word file (up to 4 MB). Our team reviews every application.</p>
          </div>
          <ApplyForm positions={[...jobs.map((j) => j.title), 'General application']} />
        </div>
      </section>
    </>
  )
}
