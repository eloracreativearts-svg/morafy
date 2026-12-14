import type { Metadata } from 'next'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { Logo } from '@/components/ui/Logo'
import demoImages from '@/content/demoImages.json'
import { getSession } from '@/lib/server/auth'
import { getContent } from '@/lib/server/cms'
import { LoginForm } from './LoginForm'
import styles from '../admin.module.css'

export const metadata: Metadata = { title: 'Sign in' }

const DEMO = process.env.NEXT_PUBLIC_DEMO_IMAGES === 'true'
const MANAGES = ['Photos', 'Projects', 'Careers', 'Enquiries']

/** The photo behind the brand panel: the hero photo uploaded in the admin, else (demo mode) a reference workshop image. */
async function brandPhoto(): Promise<{ src: string; reference: boolean } | null> {
  try {
    const { photos } = await getContent()
    if (photos.hero) return { src: photos.hero, reference: false }
  } catch {
    // No database yet: fall through to the demo image.
  }
  const ref = (demoImages as Record<string, { src?: string }>).intro?.src
  return DEMO && ref ? { src: ref, reference: true } : null
}

export default async function LoginPage() {
  let signedIn = false
  try {
    signedIn = Boolean(await getSession())
  } catch {
    // ADMIN_JWT_SECRET missing: show the form, sign-in will explain.
  }
  if (signedIn) redirect('/admin')
  const photo = await brandPhoto()
  return (
    <div className={styles.loginWrap}>
      <aside className={styles.loginBrand}>
        {photo && (
          <div className={styles.loginPhoto} aria-hidden="true">
            <Image src={photo.src} alt="" fill priority sizes="(min-width: 861px) 55vw, 100vw" className={styles.loginPhotoImg} />
          </div>
        )}
        <div className={styles.loginShade} aria-hidden="true" />
        <div className={styles.loginFrame} aria-hidden="true" />

        <div className={styles.loginBrandLogo}>
          <Logo size="lg" />
        </div>

        <div className={styles.loginBrandCopy}>
          <p className={styles.loginEyebrow}>Admin portal</p>
          <p className={styles.loginLine}>Branding, fabrication and display, crafted in Jodhpur.</p>
          <ul className={styles.loginManages} aria-label="Managed here">
            {MANAGES.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>

        <p className={styles.loginBrandFoot}>
          <span>MORAFY Private Limited · Jodhpur, Rajasthan</span>
          <span>
            © {new Date().getFullYear()}
            {photo?.reference && <span className={styles.loginRef}> · Reference photo</span>}
          </span>
        </p>
      </aside>
      <main className={styles.loginMain}>
        <div className={styles.loginCard}>
          <p className={styles.loginKicker}>Welcome back</p>
          <h1 className={styles.loginTitle}>Sign in</h1>
          <p className={styles.loginSub}>Manage photos, clients, projects, enquiries and careers.</p>
          <LoginForm />
          <p className={styles.loginFoot}>Trouble signing in? Ask a super admin to reset your password.</p>
        </div>
      </main>
    </div>
  )
}
