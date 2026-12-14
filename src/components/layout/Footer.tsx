import Link from 'next/link'
import { company, nav, services, socials } from '@/content/site'
import { getContent } from '@/lib/server/cms'
import { Logo } from '@/components/ui/Logo'
import { wordPath, wordViewBox } from '@/components/ui/logoPaths'
import { Pending } from '@/components/ui/Pending'
import styles from './Footer.module.css'

export async function Footer() {
  const { contact, contactIsSample } = await getContent()
  const year = new Date().getFullYear()
  return (
    <footer className={`theme-wine ${styles.footer}`}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.brandCol}>
            <Link href="/" aria-label={`${company.shortName} — home`} className={styles.logoLink}>
              <Logo size="lg" />
            </Link>
            <p className={`body-muted ${styles.intro}`}>
              A signage, visual branding, printing and fabrication company based in {company.location.display} —
              transforming brand ideas into impactful physical experiences.
            </p>
          </div>

          <nav aria-label="Footer" className={styles.col}>
            <h2 className={styles.colTitle}>Explore</h2>
            <ul role="list">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={styles.fLink}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.col}>
            <h2 className={styles.colTitle}>Services</h2>
            <ul role="list">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services#${s.slug}`} className={styles.fLink}>
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.col}>
            <h2 className={styles.colTitle}>Contact</h2>
            <address className={styles.address}>
              {contact.address ? <span>{contact.address}</span> : null}
              <span>
                {company.location.city}, {company.location.region} {company.location.postalCode}, {company.location.country}
              </span>
              {contact.phone ? (
                <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className={styles.fLink}>
                  {contact.phone}
                  {contactIsSample.phone && <span className="sample-tag">Sample</span>}
                </a>
              ) : (
                <Pending>Phone — awaiting details</Pending>
              )}
              {contact.email ? (
                <a href={`mailto:${contact.email}`} className={styles.fLink}>
                  {contact.email}
                  {contactIsSample.email && <span className="sample-tag">Sample</span>}
                </a>
              ) : (
                <Pending>Email — awaiting details</Pending>
              )}
            </address>
            {socials.length > 0 && (
              <ul role="list" className={styles.socials}>
                {socials.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className={styles.fLink}>
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <svg className={styles.bigWord} viewBox={wordViewBox} aria-hidden="true" focusable="false">
          <path d={wordPath} fillRule="evenodd" vectorEffect="non-scaling-stroke" />
        </svg>

        <div className={styles.bottom}>
          <p>
            © {year} {company.name}. All rights reserved.
          </p>
          <p>{company.industry}</p>
        </div>
      </div>
    </footer>
  )
}
