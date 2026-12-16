import Link from 'next/link'
import { Icon } from './icons'
import styles from '../admin.module.css'

export type Recent = { id: string; name: string; detail: string; status: string; at: Date | null }

export type DashboardProps = {
  roleNames: string
  firstName: string
  updatedAt?: string
  denied?: string
  showHealth: boolean
  health: { label: string; ok: boolean; soft?: boolean }[]
  cards: { href: string; icon: string; num: number; label: string; accent?: boolean }[]
  actions: { href: string; icon: string; label: string }[]
  enq: Recent[] | null
  app: Recent[] | null
  boxOk: boolean
  sections: [string, string, boolean][]
  demo: boolean
}

const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })

function greeting() {
  const h = Number(new Intl.DateTimeFormat('en-IN', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date()))
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

const STATUS: Record<string, { label: string; cls: 'bad' | 'warn' | 'ok' }> = {
  new: { label: 'New', cls: 'bad' },
  'in-progress': { label: 'In progress', cls: 'warn' },
  done: { label: 'Done', cls: 'ok' },
}

function RecentList({ title, href, rows, empty }: { title: string; href: string; rows: Recent[]; empty: string }) {
  return (
    <section className={styles.dashCard}>
      <header className={styles.dashCardHead}>
        <h2 className={styles.dashCardTitle}>{title}</h2>
        <Link href={href} className={styles.dashMore}>
          View all →
        </Link>
      </header>
      {rows.length === 0 ? (
        <p className={styles.dashEmpty}>{empty}</p>
      ) : (
        <ul className={styles.recent}>
          {rows.map((r) => {
            const st = STATUS[r.status] ?? STATUS.new
            return (
              <li key={r.id}>
                <span className={styles.recentAvatar} aria-hidden="true">
                  {r.name.trim().charAt(0).toUpperCase() || '?'}
                </span>
                <span className={styles.recentText}>
                  <strong>{r.name}</strong>
                  <span>{[r.detail, r.at && fmt.format(r.at)].filter(Boolean).join(' · ')}</span>
                </span>
                <span className={styles[st.cls]}>{st.label}</span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export function DashboardView({ roleNames, firstName, updatedAt, denied, showHealth, health, cards, actions, enq, app, boxOk, sections, demo }: DashboardProps) {
  return (
    <>
      <header className={styles.welcome}>
        <div>
          <p className={styles.eyebrow}>{roleNames}</p>
          <h1 className={styles.welcomeTitle}>
            {greeting()}, {firstName}
          </h1>
          <p className={styles.lead}>
            {updatedAt
              ? `Website last updated ${new Date(updatedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })}.`
              : 'Here’s what’s happening on your website.'}
          </p>
        </div>
        <a className={styles.btnGhost} href="/" target="_blank" rel="noreferrer">
          View website ↗
        </a>
      </header>

      {denied && (
        <p className={styles.notice} role="status">
          Your role doesn’t include that page. Ask a super admin if you need it.
        </p>
      )}

      {showHealth && (
        <div className={styles.healthStrip} role="status">
          {health.map((h) => (
            <span key={h.label} className={h.ok ? styles.healthOk : h.soft ? styles.healthSoft : styles.healthBad}>
              <span aria-hidden="true">{h.ok ? '●' : '○'}</span> {h.label}: {h.ok ? 'working' : h.soft ? 'off' : 'not set up yet'}
            </span>
          ))}
          <span className={styles.healthNote}>Your website team can switch these on.</span>
        </div>
      )}

      <div className={styles.dashStats}>
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`${styles.dashStat} ${c.accent ? styles.dashStatAccent : ''}`}>
            <span className={styles.dashStatIcon}>
              <Icon name={c.icon} />
            </span>
            <span className={styles.dashStatNum}>{c.num}</span>
            <span className={styles.dashStatLabel}>{c.label}</span>
          </Link>
        ))}
      </div>

      {actions.length > 0 && (
        <section className={styles.quick} aria-label="Quick actions">
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className={styles.quickBtn}>
              <Icon name={a.icon} />
              {a.label}
            </Link>
          ))}
        </section>
      )}

      <div className={styles.dashGrid}>
        {enq && <RecentList title="Recent enquiries" href="/admin/enquiries" rows={enq} empty={boxOk ? 'No enquiries yet.' : 'Couldn’t load enquiries right now.'} />}
        {app && <RecentList title="Recent applications" href="/admin/applications" rows={app} empty={boxOk ? 'No applications yet.' : 'Couldn’t load applications right now.'} />}
        {sections.length > 0 && (
          <section className={styles.dashCard}>
            <header className={styles.dashCardHead}>
              <h2 className={styles.dashCardTitle}>Website content</h2>
            </header>
            <ul className={styles.contentList}>
              {sections.map(([label, href, done]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                  <span className={done ? styles.ok : styles.warn}>{done ? 'Edited' : demo ? 'Showing samples' : 'Not edited yet'}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
