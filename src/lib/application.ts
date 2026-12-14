export type Application = {
  name: string
  email: string
  phone: string
  position: string
  experience: string
  location: string
  message: string
}

export type ApplicationErrors = Partial<Record<keyof Application | 'cv', string>>

export const CV_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]
export const CV_EXTENSIONS = ['.pdf', '.doc', '.docx']
export const CV_MAX_BYTES = 5 * 1024 * 1024

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+()\d\s-]{7,20}$/

/** Shared client + server validation for job applications. */
export function validateApplication(
  input: Partial<Record<keyof Application, unknown>>,
  cv: { name: string; size: number; type: string } | null,
  positions: string[],
): { data: Application; errors: ApplicationErrors } {
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const data: Application = {
    name: str(input.name, 120),
    email: str(input.email, 200),
    phone: str(input.phone, 30),
    position: str(input.position, 160),
    experience: str(input.experience, 60),
    location: str(input.location, 120),
    message: str(input.message, 3000),
  }
  const errors: ApplicationErrors = {}
  if (data.name.length < 2) errors.name = 'Please enter your full name.'
  if (!EMAIL.test(data.email)) errors.email = 'Please enter a valid email address.'
  if (!PHONE.test(data.phone) || data.phone.replace(/\D/g, '').length < 7) errors.phone = 'Please enter a valid phone number.'
  if (!positions.includes(data.position)) errors.position = 'Please choose the position you are applying for.'
  if (!cv) errors.cv = 'Please attach your CV (PDF or Word, up to 5 MB).'
  else {
    const ext = cv.name.toLowerCase().slice(cv.name.lastIndexOf('.'))
    if (!CV_EXTENSIONS.includes(ext)) errors.cv = 'Your CV must be a PDF or Word document.'
    else if (cv.size > CV_MAX_BYTES) errors.cv = 'Your CV must be 5 MB or smaller.'
  }
  return { data, errors }
}
