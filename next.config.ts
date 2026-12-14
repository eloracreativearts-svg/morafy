import type { NextConfig } from 'next'

// Photos uploaded in the admin portal are served from the FTP storage's public URL.
const storageHost = (() => {
  try {
    return process.env.FTP_PUBLIC_URL ? new URL(process.env.FTP_PUBLIC_URL).hostname : null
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
      ...(storageHost ? [{ protocol: 'https' as const, hostname: storageHost }] : []),
    ],
  },
  // Admin image uploads (4 MB max) go through server actions.
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
}

export default nextConfig
