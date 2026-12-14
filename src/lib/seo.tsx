import type { Metadata } from 'next'
import { company, contact, services, socials } from '@/content/site'

/** Set NEXT_PUBLIC_SITE_URL in production so canonicals, sitemap and OG URLs are absolute and correct. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${company.shortName}`,
      description,
      url: path,
      siteName: company.name,
      locale: 'en_IN',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${company.shortName}`,
      description,
    },
  }
}

/** Organization schema — only includes facts supplied by MORAFY. */
export function organizationJsonLd() {
  const sameAs = socials.map((s) => s.href)
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: company.name,
    alternateName: company.shortName,
    url: siteUrl,
    description: company.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: company.location.city,
      addressRegion: company.location.region,
      addressCountry: company.location.countryCode,
      postalCode: company.location.postalCode,
      ...(contact.address ? { streetAddress: contact.address } : {}),
    },
    ...(contact.phone ? { telephone: contact.phone } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    knowsAbout: services.flatMap((s) => s.solutions),
  }
}

/**
 * LocalBusiness schema is only emitted once a street address and phone number have been
 * supplied — Google expects these for local business results.
 */
export function localBusinessJsonLd() {
  if (!contact.address || !contact.phone) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${siteUrl}/#localbusiness`,
    name: company.name,
    url: siteUrl,
    telephone: contact.phone,
    ...(contact.email ? { email: contact.email } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.address,
      addressLocality: company.location.city,
      addressRegion: company.location.region,
      postalCode: company.location.postalCode,
      addressCountry: company.location.countryCode,
    },
    parentOrganization: { '@id': `${siteUrl}/#organization` },
  }
}

export function servicesJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': services.map((s) => ({
      '@type': 'Service',
      '@id': `${siteUrl}/services#${s.slug}`,
      name: s.title,
      description: s.description,
      serviceType: s.title,
      provider: { '@id': `${siteUrl}/#organization` },
      areaServed: { '@type': 'Country', name: company.location.country },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: s.title,
        itemListElement: s.solutions.map((name) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name },
        })),
      },
    })),
  }
}

export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
