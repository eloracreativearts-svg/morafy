import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope } from 'next/font/google'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { Cursor } from '@/components/motion/Cursor'
import { company } from '@/content/site'
import { JsonLd, localBusinessJsonLd, organizationJsonLd, siteUrl } from '@/lib/seo'
import './globals.css'

const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const sans = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${company.shortName} — Signage, Visual Branding, Printing & Fabrication | Jodhpur`,
    template: `%s | ${company.shortName}`,
  },
  description:
    'MORAFY PRIVATE LIMITED is a signage, visual branding, printing and fabrication company in Jodhpur, Rajasthan — from concept and design to manufacturing, fabrication, supply and on-site installation.',
  applicationName: company.name,
  keywords: [
    'signage company Jodhpur',
    'ACP signage',
    'LED sign boards',
    'acrylic letters',
    'channel letter signage',
    'in-store branding',
    'large-format printing',
    'flex printing Jodhpur',
    'signage fabrication Rajasthan',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: company.name,
    url: '/',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
}

export const viewport: Viewport = {
  themeColor: '#2A0B17',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${sans.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <MotionProvider>
          <Navbar />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <Cursor />
        </MotionProvider>
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={localBusinessJsonLd()} />
      </body>
    </html>
  )
}
