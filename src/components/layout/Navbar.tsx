'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { nav, services, company } from '@/content/site'
import { Logo } from '@/components/ui/Logo'
import { Magnetic } from '@/components/motion/Magnetic'
import { ENQUIRY_HREF, scrollToEnquiry } from '@/lib/enquiryLink'
import styles from './Navbar.module.css'

const EASE = [0.16, 1, 0.3, 1] as const

export function Navbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdown, setDropdown] = useState(false)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLLIElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false)
    setDropdown(false)
  }, [pathname])

  // Lock scroll + Escape for mobile menu
  useEffect(() => {
    if (!menuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        menuBtn.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  // Close dropdown on outside click / Escape
  useEffect(() => {
    if (!dropdown) return
    const onDown = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) setDropdown(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDropdown(false)
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [dropdown])

  // On the Contact page the button's URL is the current page, so scroll to the form instead
  // (closing the mobile menu first so its scroll lock is released).
  const toEnquiry = (e: React.MouseEvent) => {
    if (pathname !== '/contact' || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    setMenuOpen(false)
    setTimeout(scrollToEnquiry, menuOpen ? 60 : 0)
  }

  const isActive = useCallback(
    (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href)),
    [pathname],
  )

  return (
    <header className={`${styles.header} ${scrolled || menuOpen ? styles.solid : ''} ${menuOpen ? styles.menuOpen : ''}`}>
      <div className={`container ${styles.bar}`}>
        <Link href="/" className={styles.brand} aria-label={`${company.shortName} — home`}>
          <Logo />
        </Link>

        <nav aria-label="Primary" className={styles.desktopNav}>
          <ul role="list" className={styles.links}>
            {nav.map((item) =>
              'children' in item && item.children ? (
                <li
                  key={item.href}
                  ref={dropdownRef}
                  className={styles.hasDropdown}
                  onMouseEnter={() => setDropdown(true)}
                  onMouseLeave={() => setDropdown(false)}
                >
                  <Link href={item.href} className={`${styles.link} ${isActive(item.href) ? styles.active : ''}`} aria-current={isActive(item.href) ? 'page' : undefined}>
                    {item.label}
                  </Link>
                  <button
                    type="button"
                    className={styles.caret}
                    aria-expanded={dropdown}
                    aria-controls="services-menu"
                    aria-label="Show service categories"
                    onClick={(e) => setDropdown((v) => (e.detail === 0 ? !v : true))}
                  >
                    <svg viewBox="0 0 10 6" aria-hidden="true">
                      <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  </button>
                  <AnimatePresence>
                    {dropdown && (
                      <motion.div
                        id="services-menu"
                        className={styles.dropdown}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.35, ease: EASE }}
                      >
                        <ul role="list">
                          {services.map((s) => (
                            <li key={s.slug}>
                              <Link href={`/services#${s.slug}`} className={styles.dropItem}>
                                <span className={styles.dropNum}>{s.number}</span>
                                <span>{s.title}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              ) : (
                <li key={item.href}>
                  <Link href={item.href} className={`${styles.link} ${isActive(item.href) ? styles.active : ''}`} aria-current={isActive(item.href) ? 'page' : undefined}>
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className={styles.actions}>
          <Magnetic>
            <Link href={ENQUIRY_HREF} onClick={toEnquiry} className={`btn btn-ghost-light ${styles.cta}`}>
              Let&rsquo;s discuss your project
            </Link>
          </Magnetic>
          <button
            ref={menuBtn}
            type="button"
            className={styles.burger}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className={styles.mobile}
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <nav aria-label="Mobile" className="container">
              <ul role="list" className={styles.mobileLinks}>
                {nav.map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.2 + i * 0.06 }}
                  >
                    <Link href={item.href} className={styles.mobileLink} aria-current={isActive(item.href) ? 'page' : undefined}>
                      <span className={styles.mobileNum}>{String(i + 1).padStart(2, '0')}</span>
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                className={styles.mobileFoot}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
              >
                <Link href={ENQUIRY_HREF} onClick={toEnquiry} className="btn btn-light">
                  Let&rsquo;s discuss your project <span className="btn-arrow" aria-hidden="true">→</span>
                </Link>
                <p className={styles.mobileMeta}>{company.location.display}</p>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
