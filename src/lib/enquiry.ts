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

/** Maximum lengths, shared by the form's inputs and the server. */
export const ENQUIRY_MAX: Record<keyof Enquiry, number> = {
  name: 120,
  company: 160,
  email: 200,
  phone: 30,
  service: 120,
  size: 60,
  timeline: 60,
  details: 5000,
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+()\d\s-]{7,20}$/

/** Shared client + server validation so messages are identical in both places. */
export function validateEnquiry(input: Partial<Record<keyof Enquiry, unknown>>): { data: Enquiry; errors: EnquiryErrors } {
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const data = Object.fromEntries(
    (Object.keys(ENQUIRY_MAX) as (keyof Enquiry)[]).map((k) => [k, str(input[k], ENQUIRY_MAX[k])]),
  ) as Enquiry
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
