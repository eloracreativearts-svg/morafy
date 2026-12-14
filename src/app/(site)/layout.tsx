import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { Cursor } from '@/components/motion/Cursor'
import { ContentProvider } from '@/content/ContentProvider'
import { getContent } from '@/lib/server/cms'
import { JsonLd, localBusinessJsonLd, organizationJsonLd } from '@/lib/seo'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent()
  return (
    <ContentProvider value={content}>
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
    </ContentProvider>
  )
}
