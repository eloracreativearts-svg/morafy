/** Every "discuss your project" / "enquire" button points here. */
export const ENQUIRY_HREF = '/contact#enquiry'

/**
 * Scrolls to the enquiry form on the Contact page and moves focus to its heading, so
 * keyboard and screen-reader users land in the right place. Returns false when the form
 * is not on this page (then the link navigates normally).
 */
export function scrollToEnquiry(): boolean {
  const section = document.getElementById('enquiry')
  if (!section) return false
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  if (location.hash !== '#enquiry') history.replaceState(history.state, '', `${location.pathname}${location.search}#enquiry`)
  document.getElementById('enquiry-title')?.focus({ preventScroll: true })
  return true
}
