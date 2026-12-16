/**
 * Content managed from the admin portal. Each section stored in MongoDB overrides the
 * defaults in site.ts (and, in demo mode, the tagged samples in sample.ts).
 */
import type { CaseStudy, Job, PortfolioItem } from './site'
import * as display from './display'
import { portfolioCategories } from './site'

export type CmsContact = {
  phone: string
  whatsapp: string
  email: string
  address: string
  /** Added later; older saved documents don't have these. */
  address2?: string
  city?: string
  pin?: string
  hours?: string
  mapUrl?: string
}
export type CmsClient = { name: string; logo?: string }
export type CmsTestimonial = { quote: string; name: string; role: string }
export type CmsStat = { label: string; value: string }
export type CmsCaseStudy = Omit<CaseStudy, 'photo'> & { photo?: string }
export type CmsProject = Omit<PortfolioItem, 'photo'> & { photo?: string; brief?: string }

/** Shape of the single "site" document in the `content` collection. Every key is optional. */
export type CmsDoc = {
  contact?: CmsContact
  photos?: Record<string, string>
  clients?: CmsClient[]
  testimonials?: CmsTestimonial[]
  stats?: CmsStat[]
  caseStudies?: CmsCaseStudy[]
  projects?: CmsProject[]
  jobs?: Job[]
  updatedAt?: string
}

export type SiteContent = ReturnType<typeof resolveContent>

const orNull = (v?: string) => (v && v.trim() ? v.trim() : null)

export function resolveContent(doc: CmsDoc | null) {
  const d = doc ?? {}

  const contact = d.contact
    ? {
        ...display.contact,
        phone: orNull(d.contact.phone),
        whatsapp: orNull(d.contact.whatsapp),
        email: orNull(d.contact.email),
        address: orNull([d.contact.address, d.contact.address2].map((x) => x?.trim()).filter(Boolean).join(', ')),
        city: orNull(d.contact.city) ?? display.contact.city,
        pin: orNull(d.contact.pin) ?? display.contact.pin,
        hours: orNull(d.contact.hours),
        mapUrl: orNull(d.contact.mapUrl),
      }
    : display.contact
  const contactIsSample = d.contact ? { phone: false, whatsapp: false, email: false } : display.contactIsSample

  const managedTrust = Boolean(d.clients || d.testimonials || d.stats)
  const trust = managedTrust
    ? {
        clientLogos: (d.clients ?? []).filter((c) => c.logo).map((c) => ({ name: c.name, src: c.logo as string })),
        clientMarks: (d.clients ?? []).filter((c) => !c.logo).map((c) => c.name),
        testimonials: d.testimonials ?? [],
        stats: (d.stats ?? display.trust.stats.map((s) => ({ label: s.label, value: '' }))).map((s) => ({ label: s.label, value: orNull(s.value) })),
        isSample: false,
      }
    : display.trust

  const caseStudies = d.caseStudies
    ? d.caseStudies.map((c) => ({ ...c, photo: { brief: c.title ?? 'Signature project', src: c.photo || undefined }, isSample: false }))
    : display.caseStudies

  const portfolio = d.projects
    ? d.projects.map((p) => ({
        ...p,
        category: (portfolioCategories as readonly string[]).includes(p.category) ? p.category : portfolioCategories[0],
        photo: { brief: p.brief || p.title || p.category, src: p.photo || undefined },
        isSample: false,
      }))
    : display.portfolio

  // Roles past their closing date drop off the site automatically.
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  const jobs = (d.jobs ?? display.jobs).filter((j) => !j.closes || j.closes >= today)
  const jobsAreSample = d.jobs ? false : display.jobsAreSample

  return { contact, contactIsSample, photos: d.photos ?? {}, trust, caseStudies, portfolio, jobs, jobsAreSample }
}
