/**
 * MORAFY — single source of truth for site content.
 *
 * Everything here comes from the company introduction document supplied by
 * MORAFY PRIVATE LIMITED. Do NOT add clients, statistics, awards, certifications,
 * testimonials or contact details unless they have been verified by the company.
 *
 * Fields set to `null` are intentionally empty and render as clearly labelled
 * placeholders until real information is supplied.
 */

export const company = {
  name: 'MORAFY PRIVATE LIMITED',
  shortName: 'MORAFY',
  tagline: 'We transform brand identities into physical experiences.',
  industry: 'Signage, Visual Branding, Printing & Fabrication',
  location: {
    city: 'Jodhpur',
    region: 'Rajasthan',
    country: 'India',
    countryCode: 'IN',
    postalCode: '342013',
    display: 'Jodhpur, Rajasthan, India',
  },
  description:
    'MORAFY PRIVATE LIMITED is a signage, visual branding, printing and fabrication company based in Jodhpur, Rajasthan, India.',
} as const

/** Contact details — awaiting confirmation from MORAFY. Never invent these. */
export const contact: {
  phone: string | null
  /** WhatsApp number in international format, e.g. +91 98xxxxxxxx. */
  whatsapp: string | null
  email: string | null
  address: string | null
  hours: string | null
  mapUrl: string | null
} = {
  phone: '+91 97993 33000',
  whatsapp: '+91 97993 33000',
  email: 'shadab@morafy.in',
  address: 'Plot No. 121, Khasra No. 33/6, Tanawra Phata, Salawas Road',
  hours: null,
  mapUrl: null,
}

/** Social profiles — add only official, verified URLs. */
export const socials: { label: string; href: string }[] = []

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services', children: true },
  { label: 'Infrastructure', href: '/infrastructure' },
  { label: 'Our Work', href: '/our-work' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
] as const

export const intro = {
  heading: 'Where vision meets craftsmanship.',
  paragraphs: [
    'MORAFY PRIVATE LIMITED is a signage, visual branding, printing and fabrication company based in Jodhpur, Rajasthan, India.',
    'We bring together production infrastructure, modern machinery and skilled craftsmanship to deliver customized branding solutions — from concept and design to manufacturing, fabrication, supply and on-site installation.',
  ],
}

export const about = {
  introduction: [
    'MORAFY PRIVATE LIMITED is a signage, visual branding, printing and fabrication company based in Jodhpur, Rajasthan, India.',
    'We specialize in a wide range of signage and branding solutions, including ACP signage and cladding, LED and acrylic signage, illuminated and non-illuminated signboards, in-store branding, large-format printing, fabrication and customized branding products.',
  ],
  story: [
    'MORAFY PRIVATE LIMITED is driven by a commitment to quality, innovation and customer satisfaction in the field of signage and visual branding.',
    'Our capabilities extend across indoor and outdoor advertising, retail branding, signage manufacturing, large-format printing and customized fabrication.',
    'We combine practical industry experience, modern production technology and technical expertise to handle diverse project requirements.',
  ],
  approach: [
    'Our team understands the importance of brand visibility, consistent presentation and quality execution. From individual signage requirements to multi-location branding projects, we focus on delivering solutions that align with client specifications and project objectives.',
    'With an emphasis on continuous improvement, efficient production and professional execution, we aim to build long-term business relationships based on trust and reliability.',
  ],
  quality: [
    'Supported by our production infrastructure, modern machinery and skilled workforce, we focus on quality workmanship, consistent execution, timely delivery and dependable project coordination.',
    'At MORAFY, we aim to transform brand ideas into impactful physical experiences through precision, creativity, craftsmanship and reliable execution.',
  ],
}

/** Project stages, taken from: "design and production to fabrication, supply and on-site installation". */
export const process = [
  {
    title: 'Concept & Design',
    body: 'Every project begins with understanding the brand, the site and the objective, then translating that into a signage or branding solution aligned with client specifications.',
  },
  {
    title: 'Production',
    body: 'Printing, cutting and routing are carried out in-house, giving us closer control over manufacturing processes, customization and finishing.',
  },
  {
    title: 'Fabrication',
    body: 'Structures, metal and acrylic elements and ACP work are fabricated to suit the design and the conditions of the installation site.',
  },
  {
    title: 'Supply',
    body: 'Finished elements are prepared and coordinated for delivery — from individual signage requirements to multi-location branding projects.',
  },
  {
    title: 'On-site Installation',
    body: 'Our team manages installation on site, completing the journey from idea to a physical brand experience.',
  },
]

export const vision =
  'To establish MORAFY as a trusted and recognized name in the signage and visual branding industry through innovation, quality manufacturing and reliable project execution.'

export const mission = [
  'Deliver high-quality signage and branding solutions.',
  'Continuously improve manufacturing capabilities and technology.',
  'Maintain consistency in quality and execution.',
  'Build long-term relationships through dependable service.',
  'Provide customized solutions for diverse business requirements.',
]

export type ServiceCategory = {
  slug: string
  number: string
  title: string
  shortTitle: string
  summary: string
  description: string
  solutions: string[]
  capabilities: string[]
  photo: { brief: string; src?: string }
  detailPhotos: { brief: string; src?: string }[]
}

export const services: ServiceCategory[] = [
  {
    slug: 'signage-solutions',
    number: '01',
    title: 'Signage Solutions',
    shortTitle: 'Signage',
    summary: 'Illuminated and non-illuminated signage, ACP and lettering that give brands a confident physical presence.',
    description:
      'From ACP signage boards and cladding to LED, glow and channel letter signage, we produce signage that carries a brand clearly and consistently — by day and by night.',
    solutions: [
      'ACP Signage Boards',
      'ACP Cladding',
      'LED Sign Boards',
      'Glow Sign Boards',
      'Non-Illuminated Sign Boards',
      'Impact Boards',
      'Acrylic Letters and Logos',
      'Channel Letter Signage',
    ],
    capabilities: [
      'In-house CNC routing and laser cutting for letters and logos',
      'ACP cutting and grooving for boards and cladding',
      'Structure fabrication and on-site installation',
    ],
    photo: { brief: 'Illuminated channel-letter or LED façade signage on a completed MORAFY storefront at dusk. Wide landscape.' },
    detailPhotos: [
      { brief: 'Macro: premium 3D channel letters or acrylic lettering, showing edges, returns and finish.' },
      { brief: 'ACP cladding on a building façade, straight-on architectural view.' },
    ],
  },
  {
    slug: 'indoor-retail-branding',
    number: '02',
    title: 'Indoor & Retail Branding',
    shortTitle: 'Retail Branding',
    summary: 'In-store graphics and displays that shape how customers experience a brand inside the space.',
    description:
      'We create in-store environments that feel considered and consistent — vinyl graphics, sunboard branding, one-way vision and promotional displays tailored to each space.',
    solutions: [
      'In-store Branding',
      'Vinyl Graphics and Branding',
      'Sunboard Printing and Branding',
      'One-Way Vision',
      'Retail Display Branding',
      'Customized Promotional Displays',
    ],
    capabilities: [
      'Large-format printing on vinyl and sunboard',
      'Vinyl lamination and sunboard pasting in-house',
      'Plotter vinyl cutting for graphics and lettering',
    ],
    photo: { brief: 'Premium retail interior with MORAFY in-store branding, graphics and displays. Wide landscape.' },
    detailPhotos: [
      { brief: 'One-way vision film applied to a storefront glass.' },
      { brief: 'Detail of a customized promotional display.' },
    ],
  },
  {
    slug: 'printing-solutions',
    number: '03',
    title: 'Printing Solutions',
    shortTitle: 'Printing',
    summary: 'Large-format digital, vinyl, flex and backlit printing produced on our own machines.',
    description:
      'Our printing floor handles flex hoardings, large-format digital prints, vinyl and backlit or frontlit media — produced in-house for colour consistency and control over finishing.',
    solutions: [
      'Flex Hoarding Printing',
      'Large-Format Digital Printing',
      'Vinyl Printing',
      'Backlit and Frontlit Printing',
      'Customized Printing Solutions',
    ],
    capabilities: [
      'HP Latex 365 and Epson S60670 printers',
      'Spectra Starfire 10 feet solvent printer for large formats',
      'Lamination and mounting in-house',
    ],
    photo: { brief: 'MORAFY large-format printer in operation, print emerging — low-angle, moody light.' },
    detailPhotos: [
      { brief: 'Flex hoarding installed on site.' },
      { brief: 'Backlit print glowing in a light box.' },
    ],
  },
  {
    slug: 'fabrication-customization',
    number: '04',
    title: 'Fabrication & Customization',
    shortTitle: 'Fabrication',
    summary: 'Structures, metalwork, acrylic fabrication and ACP cutting and grooving, made to measure.',
    description:
      'Signage is only as good as the structure behind it. We fabricate signage structures and metal and acrylic elements, and cut and groove ACP to suit each design.',
    solutions: ['Signage Structure Fabrication', 'Metal and Acrylic Fabrication', 'ACP Cutting and Grooving'],
    capabilities: [
      'Electric and gas welding',
      'Iron pipe cutting for structures',
      'CNC routing, laser cutting and ACP grooving',
    ],
    photo: { brief: 'Welder fabricating a signage steel structure in the MORAFY workshop — sparks, dramatic light.' },
    detailPhotos: [
      { brief: 'ACP sheet being grooved on the ACP cutting machine.' },
      { brief: 'Fabricated acrylic component before installation.' },
    ],
  },
]

export type Machine = { name: string; group: string; role: string; photo: { brief: string; src?: string } }

/** Verified machinery list from the company introduction. No specifications are stated — do not add any. */
export const machinery: Machine[] = [
  {
    name: 'HP Latex 365 Printer',
    group: 'Printing',
    role: 'Large-format printing for vinyl, signage graphics and branding applications.',
    photo: { brief: 'HP Latex 365 printer on the MORAFY production floor.' },
  },
  {
    name: 'Epson S60670',
    group: 'Printing',
    role: 'Large-format printing for signage and branding work.',
    photo: { brief: 'Epson S60670 printer, with a print in progress.' },
  },
  {
    name: 'Spectra Starfire – 10 Feet Solvent Printer',
    group: 'Printing',
    role: 'Wide-format solvent printing for flex hoardings and large outdoor media.',
    photo: { brief: 'Spectra Starfire 10 ft solvent printer, wide view showing scale.' },
  },
  {
    name: 'CNC Router',
    group: 'Cutting & Routing',
    role: 'Routing and shaping of sheet materials for letters, logos and signage components.',
    photo: { brief: 'CNC router cutting a sheet — overhead or close detail of the spindle.' },
  },
  {
    name: 'Laser Machine',
    group: 'Cutting & Routing',
    role: 'Precise cutting and engraving for acrylic letters, logos and detailed components.',
    photo: { brief: 'Laser machine cutting acrylic, beam and glow visible.' },
  },
  {
    name: 'Plotter Vinyl Cutter – 4 Feet',
    group: 'Cutting & Routing',
    role: 'Cutting vinyl graphics, lettering and decals.',
    photo: { brief: '4 ft plotter vinyl cutter with vinyl lettering being weeded.' },
  },
  {
    name: 'ACP Cutting & Grooving Machine',
    group: 'Cutting & Routing',
    role: 'Cutting and grooving aluminium composite panels for signage boards and cladding.',
    photo: { brief: 'ACP cutting & grooving machine with a panel in place.' },
  },
  {
    name: 'Electric Welding Machine',
    group: 'Metal Fabrication',
    role: 'Welding steel structures and frames for signage.',
    photo: { brief: 'Electric welding of a signage frame, sparks in low light.' },
  },
  {
    name: 'Gas Welding Machine',
    group: 'Metal Fabrication',
    role: 'Gas welding and metalwork for fabrication requirements.',
    photo: { brief: 'Gas welding in the MORAFY workshop.' },
  },
  {
    name: 'Iron Pipe Cutter',
    group: 'Metal Fabrication',
    role: 'Cutting iron pipes and sections for signage structures.',
    photo: { brief: 'Iron pipe cutter in use, structural sections stacked behind.' },
  },
  {
    name: 'Vinyl Lamination & Sunboard Pasting Machine',
    group: 'Finishing',
    role: 'Laminating prints and mounting vinyl onto sunboard for a durable, clean finish.',
    photo: { brief: 'Lamination / sunboard pasting machine with a print feeding through.' },
  },
]

export const machineGroups = ['Printing', 'Cutting & Routing', 'Metal Fabrication', 'Finishing'] as const

export const whyMorafy = [
  {
    title: 'Quality Workmanship',
    body: 'Attention to finish and detail at every stage, from the first cut to the final installation.',
  },
  {
    title: 'Modern Production Infrastructure',
    body: 'Specialized printing, cutting, routing and fabrication machinery under one roof.',
  },
  {
    title: 'Skilled Workforce',
    body: 'A team that combines practical industry experience with technical expertise.',
  },
  {
    title: 'Reliable Project Coordination',
    body: 'Dependable coordination and timely delivery, from individual signs to multi-location projects.',
  },
  {
    title: 'Customized Branding Solutions',
    body: 'Solutions designed around client specifications and project objectives — not templates.',
  },
  {
    title: 'End-to-End Execution',
    body: 'Design, production, fabrication, supply and on-site installation managed as one integrated process.',
  },
]

export const manufacturingPoints = [
  { title: 'Production Control', body: 'In-house production gives us better control over manufacturing processes.' },
  { title: 'Customization', body: 'Each element is made to suit the brand, the specification and the site.' },
  { title: 'Finishing Quality', body: 'Lamination, mounting and finishing handled on our own equipment.' },
  { title: 'Manufacturing Capabilities', body: 'Printing, CNC routing, laser cutting, ACP grooving and welding.' },
  { title: 'Project Execution', body: 'Coordinated delivery and on-site installation by our team.' },
]

export const portfolioCategories = [
  'Architectural Signage',
  'Retail Branding',
  'Illuminated Signage',
  'Large-Format Printing',
  'Fabrication',
  'Corporate Branding',
] as const

export type PortfolioItem = {
  category: (typeof portfolioCategories)[number]
  /** Verified project title — leave null until confirmed by MORAFY. */
  title: string | null
  /** Verified location — leave null until confirmed. */
  location: string | null
  photo: { brief: string; src?: string }
  layout: 'tall' | 'wide' | 'square'
}

/**
 * Portfolio slots. These are placeholders for authentic MORAFY project photography.
 * Replace `photo.src`, `title` and `location` only with verified project information.
 */
export const portfolio: PortfolioItem[] = [
  { category: 'Architectural Signage', title: null, location: null, layout: 'tall', photo: { brief: 'Completed architectural façade signage — full building elevation.' } },
  { category: 'Illuminated Signage', title: null, location: null, layout: 'wide', photo: { brief: 'Illuminated sign at night, long exposure, street context.' } },
  { category: 'Retail Branding', title: null, location: null, layout: 'square', photo: { brief: 'Retail interior branding — store wall graphics and displays.' } },
  { category: 'Large-Format Printing', title: null, location: null, layout: 'square', photo: { brief: 'Large flex hoarding installed at height.' } },
  { category: 'Fabrication', title: null, location: null, layout: 'wide', photo: { brief: 'Fabricated signage structure before cladding.' } },
  { category: 'Corporate Branding', title: null, location: null, layout: 'tall', photo: { brief: 'Corporate reception logo wall in acrylic or metal letters.' } },
  { category: 'Illuminated Signage', title: null, location: null, layout: 'square', photo: { brief: 'Macro: illuminated LED channel letters, glow and material finish.' } },
  { category: 'Architectural Signage', title: null, location: null, layout: 'wide', photo: { brief: 'ACP cladding with integrated signage, wide architectural view.' } },
]

export const enquiryServices = [
  ...services.map((s) => s.title),
  'Multiple services / complete branding project',
  'Other',
]

/**
 * Signature case studies for the Our Work page. Every field is a placeholder
 * until MORAFY supplies verified project information. Do not invent details.
 */
export type CaseStudy = {
  category: (typeof portfolioCategories)[number]
  title: string | null
  location: string | null
  brief: string | null
  materials: string | null
  outcome: string | null
  photo: { brief: string; src?: string }
}

export const caseStudies: CaseStudy[] = [
  {
    category: 'Illuminated Signage',
    title: null,
    location: null,
    brief: null,
    materials: null,
    outcome: null,
    photo: { brief: 'Signature MORAFY illuminated façade project at dusk — wide hero view of the finished installation.' },
  },
  {
    category: 'Retail Branding',
    title: null,
    location: null,
    brief: null,
    materials: null,
    outcome: null,
    photo: { brief: 'Signature MORAFY retail interior — finished store branding, wide view.' },
  },
]

/**
 * Trust signals. All empty until MORAFY supplies verified material:
 * client logos (with permission), genuine testimonials and confirmed figures.
 * Empty entries render as clearly labelled placeholder slots.
 */
export const trust: {
  clientLogos: { name: string; src: string }[]
  testimonials: { quote: string; name: string; role: string }[]
  stats: { label: string; value: string | null }[]
} = {
  clientLogos: [],
  testimonials: [],
  stats: [
    { label: 'Projects delivered', value: null },
    { label: 'Years of experience', value: null },
    { label: 'Cities served', value: null },
  ],
}

export const enquirySizes = ['Single sign or element', 'One site / store', 'Multiple sites', 'Not sure yet'] as const
export const enquiryTimelines = ['As soon as possible', 'Within 1–3 months', '3+ months', 'Just exploring'] as const

/** Job openings for the Careers page. Managed from the admin portal once it is connected. */
export type Job = {
  slug: string
  title: string
  department: string
  location: string
  type: string
  experience: string
  summary: string
  responsibilities: string[]
  /** Last day to apply (YYYY-MM-DD). The role is hidden on the site after this date. */
  closes?: string
}

export const jobs: Job[] = []
