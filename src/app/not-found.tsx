import Link from 'next/link'

export default function NotFound() {
  return (
    <section
      className="theme-burgundy"
      style={{ minHeight: '80svh', display: 'grid', alignItems: 'end', paddingTop: 'calc(var(--nav-h) + var(--space-9))', paddingBottom: 'var(--space-9)' }}
    >
      <div className="container" style={{ display: 'grid', gap: 'var(--space-6)' }}>
        <p className="eyebrow">Error 404</p>
        <h1 className="display display-1" style={{ maxWidth: '12ch' }}>
          This page <em>isn’t</em> on our drawings.
        </h1>
        <div>
          <Link href="/" className="btn btn-light">
            Return home <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
