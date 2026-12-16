import { Suspense } from 'react'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal } from '@/components/motion/Reveal'
import { Pending } from '@/components/ui/Pending'
import { company, socials } from '@/content/site'
import { getContent } from '@/lib/server/cms'
import { pageMetadata } from '@/lib/seo'
import { ContactForm } from './ContactForm'
import styles from './contact.module.css'

export const metadata = pageMetadata({
  title: 'Contact',
  description:
    'Start your signage, branding, printing or fabrication project with MORAFY PRIVATE LIMITED, Jodhpur, Rajasthan. Send us your project enquiry.',
  path: '/contact',
})

export default async function ContactPage() {
  const { contact, contactIsSample } = await getContent()
  return (
    <>
      <PageHero
        eyebrow="Contact"
        lines={['Let’s discuss', <em key="p">your project.</em>]}
        lede="Tell us what you’re planning — from a single sign to a multi-location branding rollout."
        index="(C)"
        photo={{ slot: 'contact-bg', brief: 'Elegant architectural background: a MORAFY façade or signage installation at dusk. Wide landscape, calm composition.' }}
      />

      <section id="enquiry" className="section theme-ivory" aria-labelledby="enquiry-title">
        <div className={`container ${styles.layout}`}>
          <aside className={styles.info}>
            <Reveal>
              <p className="eyebrow">Project enquiry</p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 id="enquiry-title" tabIndex={-1} className="display display-2">
                Start <em style={{ color: 'var(--c-accent)' }}>here.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <dl className={styles.details}>
                <div>
                  <dt>Location</dt>
                  <dd>
                    {contact.address && (
                      <>
                        Morafy Private Limited
                        <br />
                        {contact.address}
                        <br />
                      </>
                    )}
                    {contact.city}, {company.location.region} {contact.pin}, {company.location.country}
                    {contact.mapUrl && (
                      <>
                        <br />
                        <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer">
                          Open in Maps
                        </a>
                      </>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    {contact.phone ? (
                      <a href={`tel:${contact.phone.replace(/\s+/g, '')}`}>
                        {contact.phone}
                        {contactIsSample.phone && <span className="sample-tag">Sample</span>}
                      </a>
                    ) : (
                      <Pending>Awaiting details</Pending>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    {contact.email ? <a href={`mailto:${contact.email}`}>
                        {contact.email}
                        {contactIsSample.email && <span className="sample-tag">Sample</span>}
                      </a> : <Pending>Awaiting details</Pending>}
                  </dd>
                </div>
                {contact.hours && (
                  <div>
                    <dt>Hours</dt>
                    <dd>{contact.hours}</dd>
                  </div>
                )}
                {socials.length > 0 && (
                  <div>
                    <dt>Follow</dt>
                    <dd className={styles.socials}>
                      {socials.map((s) => (
                        <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">
                          {s.label}
                        </a>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </Reveal>
            <Reveal delay={0.15}>
              {contact.whatsapp || contact.phone ? (
                <div className={styles.direct}>
                  {contact.whatsapp && (
                    <a
                      className="btn"
                      href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp us <span className="btn-arrow" aria-hidden="true">→</span>
                    </a>
                  )}
                  {contact.phone && (
                    <a className="btn btn-ghost-dark" href={`tel:${contact.phone.replace(/\s+/g, '')}`}>
                      Call the studio
                    </a>
                  )}
                </div>
              ) : (
                <p className={styles.directNote}>
                  WhatsApp and call buttons appear here once MORAFY’s numbers are added.
                </p>
              )}
            </Reveal>
          </aside>

          <Reveal delay={0.1} className={styles.formCol}>
            <Suspense fallback={null}>
              <ContactForm fallback={{ phone: contact.phone, email: contact.email }} />
            </Suspense>
          </Reveal>
        </div>
      </section>
    </>
  )
}
