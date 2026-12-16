/**
 * Validation rules for the admin content editors. Shared by the browser (to show errors
 * next to the field before saving) and the server (which rejects anything that breaks
 * them), so the messages are identical in both places.
 */

export type FieldRule = {
  label: string
  required?: boolean
  /** Minimum length once something is typed (empty is handled by `required`). */
  min?: number
  max: number
  /**
   * email · phone (Indian: 10 digits, optional +91 or 0) · pin (6 digits) ·
   * url (uploaded file: https:// or a site path) · link (http:// or https://) ·
   * number (starts with a number, e.g. 500+) · futureDate (YYYY-MM-DD, today or later)
   */
  format?: 'email' | 'phone' | 'pin' | 'url' | 'link' | 'number' | 'futureDate'
  /** Text with one entry per line: `max` applies to each line, `maxLines` to the count. */
  maxLines?: number
}

export type SectionRules = { item: string; fields: Record<string, FieldRule> }

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** +91 98765 43210 · 9876543210 · 0291 2345678 (spaces and dashes are ignored). */
export const PHONE_RE = /^(?:\+91|0)?\d{10}$/
export const PIN_RE = /^[1-9]\d{5}$/

/** Today's date in India as YYYY-MM-DD, so browser and server agree. */
export const todayIST = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())

export const SECTION_RULES = {
  contact: {
    item: 'Contact details',
    fields: {
      address: { label: 'Address line 1', required: true, min: 5, max: 200 },
      address2: { label: 'Address line 2', max: 150 },
      city: { label: 'City', required: true, min: 2, max: 60 },
      pin: { label: 'PIN code', required: true, max: 6, format: 'pin' },
      phone: { label: 'Phone', required: true, max: 20, format: 'phone' },
      whatsapp: { label: 'WhatsApp number', max: 20, format: 'phone' },
      email: { label: 'Email', required: true, max: 200, format: 'email' },
      mapUrl: { label: 'Map link', max: 500, format: 'link' },
      hours: { label: 'Opening hours', max: 120 },
    },
  },
  clients: {
    item: 'Client',
    fields: { name: { label: 'Client name', required: true, min: 2, max: 80 }, logo: { label: 'Logo', max: 1000, format: 'url' } },
  },
  testimonials: {
    item: 'Testimonial',
    fields: {
      quote: { label: 'Quote', required: true, min: 20, max: 600 },
      name: { label: 'Name', required: true, min: 2, max: 80 },
      role: { label: 'Role and company', max: 120 },
    },
  },
  stats: {
    item: 'Figure',
    fields: { value: { label: 'Value', max: 20, format: 'number' }, label: { label: 'Label', required: true, min: 2, max: 60 } },
  },
  caseStudies: {
    item: 'Signature project',
    fields: {
      title: { label: 'Title', required: true, min: 3, max: 120 },
      location: { label: 'Location', required: true, min: 2, max: 120 },
      category: { label: 'Category', required: true, max: 80 },
      brief: { label: 'The brief', required: true, min: 20, max: 600 },
      materials: { label: 'Materials and process', min: 20, max: 600 },
      outcome: { label: 'Outcome', min: 20, max: 600 },
      photo: { label: 'Photo', required: true, max: 1000, format: 'url' },
    },
  },
  projects: {
    item: 'Project',
    fields: {
      title: { label: 'Project title', required: true, min: 3, max: 120 },
      location: { label: 'Location', required: true, min: 2, max: 120 },
      category: { label: 'Category', required: true, max: 80 },
      brief: { label: 'Short description', min: 10, max: 300 },
      photo: { label: 'Photo', required: true, max: 1000, format: 'url' },
    },
  },
  jobs: {
    item: 'Job',
    fields: {
      title: { label: 'Job title', required: true, min: 3, max: 120 },
      department: { label: 'Department', max: 80 },
      location: { label: 'Location', required: true, min: 2, max: 120 },
      type: { label: 'Type', required: true, min: 2, max: 60 },
      experience: { label: 'Experience', max: 60 },
      closes: { label: 'Closing date', max: 10, format: 'futureDate' },
      summary: { label: 'About the role', required: true, min: 30, max: 1000 },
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
  if (rule.min && v.length < rule.min) return `${rule.label} needs at least ${rule.min} characters.`
  switch (rule.format) {
    case 'email':
      return EMAIL_RE.test(v) ? null : `${rule.label} must be a valid email address, e.g. name@morafy.in.`
    case 'phone':
      return PHONE_RE.test(v.replace(/[\s()-]/g, '')) ? null : `${rule.label} must be a 10-digit Indian number, e.g. +91 97993 33000.`
    case 'pin':
      return PIN_RE.test(v) ? null : `${rule.label} must be 6 digits, e.g. 342013.`
    case 'url':
      return /^https:\/\/\S+$/.test(v) || v.startsWith('/') ? null : `${rule.label} must be an https:// address.`
    case 'link':
      return /^https?:\/\/[^\s/]+\.[^\s]+$/.test(v) ? null : `${rule.label} must be a web address starting with http:// or https://.`
    case 'number':
      return /^\d/.test(v) ? null : `${rule.label} must start with a number, e.g. 500+ or 12.`
    case 'futureDate':
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) return `${rule.label} must be a date.`
      if (v < todayIST()) return `${rule.label} can't be in the past.`
      if (v > `${Number(todayIST().slice(0, 4)) + 2}-12-31`) return `${rule.label} must be within the next two years.`
      return null
  }
  return null
}

/** Errors for one item of a list section (or the single contact object), keyed by field. */
export function itemErrors(section: RuledSection, row: unknown): Record<string, string> {
  const rules = SECTION_RULES[section] as SectionRules
  const o = row && typeof row === 'object' ? (row as Record<string, unknown>) : {}
  const out: Record<string, string> = {}
  for (const [key, rule] of Object.entries(rules.fields)) {
    const m = fieldError(rule, o[key])
    if (m) out[key] = m
  }
  return out
}

export type SectionError = { index: number | null; key: string; message: string }

/** Every error in a section's value; `index` is the item's position (null for single objects). */
const stableKey = (row: unknown) =>
  JSON.stringify(row && typeof row === 'object' ? Object.fromEntries(Object.entries(row as Record<string, unknown>).filter(([, v]) => v !== '' && v != null).sort(([a], [b]) => a.localeCompare(b))) : row)

/** `unchanged`: the items already saved; identical items are not re-checked. */
export function validateSection(section: RuledSection, value: unknown, unchanged?: unknown[]): SectionError[] {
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
  // Items saved before a field became required keep working: only new or changed items are checked.
  const keep = new Set((unchanged ?? []).map(stableKey))
  return value.flatMap((row, i) => (keep.has(stableKey(row)) ? [] : check(row, i)))
}

/** "Job 3: Job title is required." (plus how many more problems there are). */
export function describeErrors(section: RuledSection, errors: SectionError[]): string {
  const first = errors[0]
  const where = first.index == null ? '' : `${SECTION_RULES[section].item} ${first.index + 1}: `
  const more = errors.length > 1 ? ` (${errors.length - 1} more ${errors.length === 2 ? 'problem' : 'problems'} highlighted.)` : ''
  return `Not saved. ${where}${first.message}${more}`
}
