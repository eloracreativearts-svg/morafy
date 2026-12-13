/**
 * SAMPLE CONTENT FOR CLIENT PRESENTATIONS ONLY.
 *
 * Everything in this file is invented, so the demo site looks complete. It is
 * shown only when NEXT_PUBLIC_DEMO_IMAGES=true, and every block is tagged
 * "Sample" on the page. Replace each item in src/content/site.ts with verified
 * MORAFY information before launch (see "Sample content to replace" in README.md).
 */
import type { CaseStudy } from './site'

export const sampleContact = {
  phone: '+91 00000 00000',
  whatsapp: '+91 00000 00000',
  email: 'hello@example.com',
}

/** Fictional client wordmarks, not real brands. */
export const sampleClientMarks = ['Aurelle', 'Monteval', 'Sandstone & Co.', 'Halden', 'Verano Living', 'Northgate']

export const sampleTestimonial = {
  quote:
    'MORAFY took our façade signage from first sketch to final installation. The finish is exceptional, and it was delivered exactly when promised.',
  name: 'R. Mehta',
  role: 'Operations Head, retail brand',
}

export const sampleStats: Record<string, string> = {
  'Projects delivered': '150+',
  'Years of experience': '10+',
  'Cities served': '20+',
}

export const sampleCaseStudies: Pick<CaseStudy, 'title' | 'brief' | 'materials' | 'outcome'>[] = [
  {
    title: 'Illuminated façade, flagship showroom',
    brief: 'A façade identity that commands a busy arterial road by day and stays legible after dark.',
    materials: 'ACP cladding, LED-lit 3D acrylic channel letters, brushed stainless-steel trims.',
    outcome: 'A landmark frontage designed, fabricated and installed entirely in-house.',
  },
  {
    title: 'Store interior branding, lifestyle retail',
    brief: 'One consistent brand language across walls, displays, windows and wayfinding.',
    materials: 'Printed vinyl graphics, backlit fabric lightboxes, acrylic display units.',
    outcome: 'A coherent in-store experience from the shopfront to the checkout.',
  },
]

/** Sample titles for the gallery, in the same order as `portfolio` in site.ts. */
export const samplePortfolioTitles = [
  'Commercial complex façade signage',
  'Night-lit storefront fascia',
  'Retail interior wall graphics',
  'Highway-scale flex hoarding',
  'Steel sub-frame for rooftop signage',
  'Reception logo wall, corporate office',
  'LED channel letters, detail',
  'ACP-clad entrance with integrated lettering',
]
