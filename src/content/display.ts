/**
 * Content as displayed. In demo mode (NEXT_PUBLIC_DEMO_IMAGES=true) empty fields are
 * filled from sample.ts and flagged with `isSample` so the UI can tag them.
 * SEO and structured data keep using site.ts directly, so sample content never
 * reaches search engines as fact.
 */
import * as site from './site'
import * as sample from './sample'

export const DEMO = process.env.NEXT_PUBLIC_DEMO_IMAGES === 'true'

export const contact = {
  ...site.contact,
  city: site.company.location.city as string,
  pin: site.company.location.postalCode as string,
  phone: site.contact.phone ?? (DEMO ? sample.sampleContact.phone : null),
  whatsapp: site.contact.whatsapp ?? (DEMO ? sample.sampleContact.whatsapp : null),
  email: site.contact.email ?? (DEMO ? sample.sampleContact.email : null),
}
export const contactIsSample = {
  phone: !site.contact.phone && DEMO,
  whatsapp: !site.contact.whatsapp && DEMO,
  email: !site.contact.email && DEMO,
}

const trustSample = DEMO && site.trust.testimonials.length === 0
export const trust = {
  clientLogos: site.trust.clientLogos,
  clientMarks: site.trust.clientLogos.length === 0 && DEMO ? sample.sampleClientMarks : [],
  testimonials: site.trust.testimonials.length ? site.trust.testimonials : DEMO ? [sample.sampleTestimonial] : [],
  stats: site.trust.stats.map((s) => ({ ...s, value: s.value ?? (DEMO ? sample.sampleStats[s.label] ?? null : null) })),
  isSample: trustSample,
}

export const caseStudies = site.caseStudies.map((c, i) => {
  const s = DEMO ? sample.sampleCaseStudies[i] : undefined
  return {
    ...c,
    title: c.title ?? s?.title ?? null,
    brief: c.brief ?? s?.brief ?? null,
    materials: c.materials ?? s?.materials ?? null,
    outcome: c.outcome ?? s?.outcome ?? null,
    isSample: Boolean(s) && !c.title,
  }
})

export const portfolio = site.portfolio.map((p, i) => ({
  ...p,
  title: p.title ?? (DEMO ? sample.samplePortfolioTitles[i] ?? null : null),
  isSample: !p.title && DEMO,
}))

export const jobs = site.jobs.length ? site.jobs : DEMO ? sample.sampleJobs : []
export const jobsAreSample = site.jobs.length === 0 && DEMO
