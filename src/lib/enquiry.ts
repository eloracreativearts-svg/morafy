import { enquiryServices, enquirySizes, enquiryTimelines } from '@/content/site'

export type Enquiry = {
  name: string
  company: string
  email: string
  phone: string
  service: string
  size: string
  timeline: string
  details: string
}

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+()\d\s-]{7,20}$/

/** Shared client + server validation so messages are identical in both places. */
export function validateEnquiry(input: Partial<Record<keyof Enquiry, unknown>>): { data: Enquiry; errors: EnquiryErrors } {
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const data: Enquiry = {
    name: str(input.name, 120),
    company: str(input.company, 160),
    email: str(input.email, 200),
    phone: str(input.phone, 30),
    service: str(input.service, 120),
    size: str(input.size, 60),
    timeline: str(input.timeline, 60),
    details: str(input.details, 5000),
  }
  const errors: EnquiryErrors = {}
  if (data.name.length < 2) errors.name = 'Please enter your full name.'
  if (!EMAIL.test(data.email)) errors.email = 'Please enter a valid email address, e.g. name@company.com.'
  if (!PHONE.test(data.phone) || data.phone.replace(/\D/g, '').length < 7)
    errors.phone = 'Please enter a valid phone number, including the country code if outside India.'
  if (!enquiryServices.includes(data.service)) errors.service = 'Please choose the service you require.'
  if (data.size && !(enquirySizes as readonly string[]).includes(data.size)) errors.size = 'Please choose a project size from the list.'
  if (data.timeline && !(enquiryTimelines as readonly string[]).includes(data.timeline))
    errors.timeline = 'Please choose a timeline from the list.'
  if (data.details.length < 20) errors.details = 'Please tell us a little more about your project (at least 20 characters).'
  return { data, errors }
}
