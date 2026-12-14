/**
 * Validation rules for the admin content editors. Shared by the browser (to show errors
 * next to the field before saving) and the server (which rejects anything that breaks
 * them), so the messages are identical in both places.
 */

export type FieldRule = {
  label: string
  required?: boolean
  max: number
  format?: 'email' | 'phone' | 'url'
  /** Text with one entry per line: `max` applies to each line, `maxLines` to the count. */
  maxLines?: number
}

export type SectionRules = { item: string; fields: Record<string, FieldRule> }

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const PHONE_RE = /^\+?[\d\s()-]{7,20}$/

export const SECTION_RULES = {
  contact: {
    item: 'Contact details',
    fields: {
      phone: { label: 'Phone', max: 40, format: 'phone' },
      whatsapp: { label: 'WhatsApp number', max: 40, format: 'phone' },
      email: { label: 'Email', max: 200, format: 'email' },
      address: { label: 'Street address', max: 300 },
    },
  },
  clients: {
    item: 'Client',
    fields: { name: { label: 'Client name', required: true, max: 80 }, logo: { label: 'Logo', max: 1000, format: 'url' } },
  },
  testimonials: {
    item: 'Testimonial',
    fields: {
      quote: { label: 'Quote', required: true, max: 600 },
      name: { label: 'Name', required: true, max: 80 },
      role: { label: 'Role and company', max: 120 },
    },
  },
  stats: {
    item: 'Figure',
    fields: { value: { label: 'Value', required: true, max: 20 }, label: { label: 'Label', required: true, max: 60 } },
  },
  caseStudies: {
    item: 'Signature project',
    fields: {
      title: { label: 'Title', max: 120 },
      location: { label: 'Location', max: 120 },
      brief: { label: 'The brief', max: 600 },
      materials: { label: 'Materials and process', max: 600 },
      outcome: { label: 'Outcome', max: 600 },
      photo: { label: 'Photo', max: 1000, format: 'url' },
    },
  },
  projects: {
    item: 'Project',
    fields: {
      title: { label: 'Project title', max: 120 },
      location: { label: 'Location', max: 120 },
      brief: { label: 'Short description', max: 300 },
      photo: { label: 'Photo', max: 1000, format: 'url' },
    },
  },
  jobs: {
    item: 'Job',
    fields: {
      title: { label: 'Job title', required: true, max: 120 },
      department: { label: 'Department', max: 80 },
      location: { label: 'Location', max: 120 },
      type: { label: 'Type', max: 60 },
      experience: { label: 'Experience', max: 60 },
      summary: { label: 'About the role', required: true, max: 1000 },
      responsibilities: { label: 'Responsibilities', max: 200, maxLines: 12 },
    },
  },
} as const satisfies Record<string, SectionRules>

export type RuledSection = keyof typeof SECTION_RULES
export const hasRules = (k: string): k is RuledSection => Object.hasOwn(SECTION_RULES, k)

/** The error for one field value, or null. */
export function fieldError(rule: FieldRule, raw: unknown): string | null {
  const text = Array.isArray(raw) ? raw.join('\n') : typeof raw === 'string' ? raw : raw == null ? '' : String(raw)
  const v = text.trim()
  if (!v) return rule.required ? `${rule.label} is required.` : null
  if (rule.maxLines) {
    const lines = v.split('\n').map((l) => l.trim()).filter(Boolean)
    if (lines.length > rule.maxLines) return `${rule.label}: at most ${rule.maxLines} lines.`
    if (lines.some((l) => l.length > rule.max)) return `${rule.label}: each line can be at most ${rule.max} characters.`
    return null
  }
  if (v.length > rule.max) return `${rule.label} can be at most ${rule.max} characters (now ${v.length}).`
  if (rule.format === 'email' && !EMAIL_RE.test(v)) return `${rule.label} must be a valid email address, e.g. name@morafy.in.`
  if (rule.format === 'phone' && (!PHONE_RE.test(v) || v.replace(/\D/g, '').length < 7))
    return `${rule.label} must be a valid phone number, e.g. +91 97993 33000.`
  if (rule.format === 'url' && !/^https:\/\//.test(v) && !v.startsWith('/')) return `${rule.label} must be an https:// address.`
  return null
}

export type SectionError = { index: number | null; key: string; message: string }

/** Every error in a section's value; `index` is the item's position (null for single objects). */
export function validateSection(section: RuledSection, value: unknown): SectionError[] {
  const rules = SECTION_RULES[section] as SectionRules
  const check = (row: unknown, index: number | null): SectionError[] => {
    const o = row && typeof row === 'object' ? (row as Record<string, unknown>) : {}
    return Object.entries(rules.fields).flatMap(([key, rule]) => {
      const message = fieldError(rule, o[key])
      return message ? [{ index, key, message }] : []
    })
  }
  if (section === 'contact') return check(value, null)
  if (!Array.isArray(value)) return [{ index: null, key: '', message: 'Invalid data.' }]
  return value.flatMap((row, i) => check(row, i))
}

/** "Job 3: Job title is required." (plus how many more problems there are). */
export function describeErrors(section: RuledSection, errors: SectionError[]): string {
  const first = errors[0]
  const where = first.index == null ? '' : `${SECTION_RULES[section].item} ${first.index + 1}: `
  const more = errors.length > 1 ? ` (${errors.length - 1} more ${errors.length === 2 ? 'problem' : 'problems'} highlighted.)` : ''
  return `Not saved. ${where}${first.message}${more}`
}
