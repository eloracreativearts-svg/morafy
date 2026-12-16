import type { NextConfig } from 'next'

// Photos uploaded in the admin portal are served from the FTP storage's public URL.
const storageHost = (() => {
  try {
    const raw = (process.env.FTP_PUBLIC_URL ?? '').trim().replace(/^['"]+|['"]+$/g, '').replace(/[\s,;/]+$/g, '')
    return raw ? new URL(raw).hostname : null
  } catch {
    return null
  }
})()

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Demo-mode reference photography (NEXT_PUBLIC_DEMO_IMAGES=true) is served from Unsplash.
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      // The shared FTP storage (same as Elora), allowed even if FTP_PUBLIC_URL was added after this build.
      { protocol: 'https', hostname: 'storage.enamorimpex.com' },
      ...(storageHost && storageHost !== 'storage.enamorimpex.com' ? [{ protocol: 'https' as const, hostname: storageHost }] : []),
    ],
  },
  // Admin image uploads (4 MB max) go through server actions.
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
}

export default nextConfig
