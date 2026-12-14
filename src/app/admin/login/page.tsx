import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Logo } from '@/components/ui/Logo'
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
      <div className={styles.loginCard}>
        <div className={styles.loginLogo}>
          <Logo size="lg" />
        </div>
        <h1 className={styles.loginTitle}>Admin portal</h1>
        <p className={styles.loginSub}>Sign in to manage photos, clients, projects and careers.</p>
        <LoginForm />
      </div>
    </div>
  )
}
