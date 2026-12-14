import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Logo } from '@/components/ui/Logo'
import { wordPath, wordViewBox } from '@/components/ui/logoPaths'
import { getSession } from '@/lib/server/auth'
import { LoginForm } from './LoginForm'
import styles from '../admin.module.css'

export const metadata: Metadata = { title: 'Sign in' }

export default async function LoginPage() {
  let signedIn = false
  try {
    signedIn = Boolean(await getSession())
  } catch {
    // ADMIN_JWT_SECRET missing: show the form, sign-in will explain.
  }
  if (signedIn) redirect('/admin')
  return (
    <div className={styles.loginWrap}>
      <aside className={`${styles.loginBrand} texture-brushed`}>
        <div className={styles.loginBrandLogo}>
          <Logo size="lg" />
        </div>
        <div className={styles.loginBrandCopy}>
          <p className={styles.loginEyebrow}>Admin portal</p>
          <p className={styles.loginLine}>Branding, fabrication and display, crafted in Jodhpur.</p>
        </div>
        <svg className={styles.loginWord} viewBox={wordViewBox} aria-hidden="true" focusable="false">
          <path d={wordPath} fillRule="evenodd" vectorEffect="non-scaling-stroke" />
        </svg>
      </aside>
      <main className={styles.loginMain}>
        <div className={styles.loginCard}>
          <p className={styles.loginKicker}>Welcome back</p>
          <h1 className={styles.loginTitle}>Sign in</h1>
          <p className={styles.loginSub}>Manage photos, clients, projects, enquiries and careers.</p>
          <LoginForm />
          <p className={styles.loginFoot}>
            Trouble signing in? Ask a super admin to reset your password.
          </p>
        </div>
      </main>
    </div>
  )
}
