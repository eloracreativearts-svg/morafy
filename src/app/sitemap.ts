import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/seo'

const routes = [
  { path: '', priority: 1 },
  { path: '/about', priority: 0.8 },
  { path: '/services', priority: 0.9 },
  { path: '/infrastructure', priority: 0.7 },
  { path: '/our-work', priority: 0.7 },
  { path: '/careers', priority: 0.6 },
  { path: '/contact', priority: 0.8 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({
    url: `${siteUrl}${r.path}`,
    changeFrequency: 'monthly',
    priority: r.priority,
  }))
}
