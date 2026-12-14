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
// Vercel rejects request bodies over 4.5 MB before they reach the site, so 4 MB leaves room for the form fields.
export const CV_MAX_BYTES = 4 * 1024 * 1024

/** Maximum lengths, shared by the form's inputs and the server. */
export const APPLICATION_MAX: Record<keyof Application, number> = {
  name: 120,
  email: 200,
  phone: 30,
  position: 160,
  experience: 60,
  location: 120,
  message: 3000,
}

/** The CV problem, or null. Checked when the file is chosen and again on submit. */
export function cvError(cv: { name: string; size: number } | null): string | null {
  if (!cv) return 'Please attach your CV (PDF or Word, up to 4 MB).'
  const ext = cv.name.toLowerCase().slice(cv.name.lastIndexOf('.'))
  if (!CV_EXTENSIONS.includes(ext)) return 'Your CV must be a PDF or Word document (.pdf, .doc or .docx).'
  if (cv.size === 0) return 'That file is empty. Please choose your CV again.'
  if (cv.size > CV_MAX_BYTES) return `Your CV is ${(cv.size / 1024 / 1024).toFixed(1)} MB. It must be 4 MB or smaller; try saving it as a PDF.`
  return null
}

/** Checks the file's first bytes match a PDF or Word document, whatever its name says. */
export function cvContentMatches(bytes: Uint8Array, name: string): boolean {
  const ext = name.toLowerCase().slice(name.lastIndexOf('.'))
  const starts = (sig: number[]) => sig.every((b, i) => bytes[i] === b)
  if (ext === '.pdf') return starts([0x25, 0x50, 0x44, 0x46]) // %PDF
  if (ext === '.docx') return starts([0x50, 0x4b, 0x03, 0x04]) // zip container
  if (ext === '.doc') return starts([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]) // OLE container
  return false
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+()\d\s-]{7,20}$/

/** Shared client + server validation for job applications. */
export function validateApplication(
  input: Partial<Record<keyof Application, unknown>>,
  cv: { name: string; size: number; type: string } | null,
  positions: string[],
): { data: Application; errors: ApplicationErrors } {
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const data = Object.fromEntries(
    (Object.keys(APPLICATION_MAX) as (keyof Application)[]).map((k) => [k, str(input[k], APPLICATION_MAX[k])]),
  ) as Application
  const errors: ApplicationErrors = {}
  if (data.name.length < 2) errors.name = 'Please enter your full name.'
  if (!EMAIL.test(data.email)) errors.email = 'Please enter a valid email address.'
  if (!PHONE.test(data.phone) || data.phone.replace(/\D/g, '').length < 7) errors.phone = 'Please enter a valid phone number.'
  if (!positions.includes(data.position)) errors.position = 'Please choose the position you are applying for.'
  const cvProblem = cvError(cv)
  if (cvProblem) errors.cv = cvProblem
  return { data, errors }
}
