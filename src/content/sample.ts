/**
 * SAMPLE CONTENT FOR CLIENT PRESENTATIONS ONLY.
 *
 * Everything in this file is invented, so the demo site looks complete. It is
 * shown only when NEXT_PUBLIC_DEMO_IMAGES=true, and every block is tagged
 * "Sample" on the page. Replace each item in src/content/site.ts with verified
 * MORAFY information before launch (see "Sample content to replace" in README.md).
 */
import type { CaseStudy, Job } from './site'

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

/** Sample job openings so the Careers page can be presented. */
export const sampleJobs: Job[] = [
  {
    slug: 'cnc-router-operator',
    title: 'CNC Router Operator',
    department: 'Production',
    location: 'Jodhpur (on site)',
    type: 'Full time',
    experience: '2+ years',
    summary: 'Run and maintain our CNC router to cut ACP, acrylic, MDF and other signage materials to precise drawings.',
    responsibilities: [
      'Set up jobs from vector files and material specifications',
      'Operate, calibrate and maintain the CNC router',
      'Check every cut against drawings and quality standards',
    ],
  },
  {
    slug: 'signage-fabricator-welder',
    title: 'Signage Fabricator / Welder',
    department: 'Metal Fabrication',
    location: 'Jodhpur (on site)',
    type: 'Full time',
    experience: '3+ years',
    summary: 'Fabricate steel and aluminium structures, frames and channel-letter bodies for indoor and outdoor signage.',
    responsibilities: [
      'Electric and gas welding of frames and sub-structures',
      'Cutting, grinding and finishing metal components',
      'Work with the installation team on site fit-outs',
    ],
  },
  {
    slug: 'graphic-designer',
    title: 'Graphic Designer (Signage & Print)',
    department: 'Design',
    location: 'Jodhpur',
    type: 'Full time',
    experience: '1–3 years',
    summary: 'Turn brand guidelines into production-ready signage, large-format print and in-store branding artwork.',
    responsibilities: [
      'Prepare print- and cut-ready files in CorelDRAW / Illustrator',
      'Create mock-ups and site visualisations for client approval',
      'Coordinate with production on materials and finishes',
    ],
  },
  {
    slug: 'installation-technician',
    title: 'Installation Technician',
    department: 'Projects',
    location: 'Jodhpur and travel across Rajasthan',
    type: 'Full time',
    experience: '1+ year',
    summary: 'Install signage, cladding and branding elements safely and neatly at client sites.',
    responsibilities: [
      'Install signboards, letters, lightboxes and ACP cladding',
      'Handle electrical connections for illuminated signage',
      'Follow site safety practices and document completed work',
    ],
  },
]
