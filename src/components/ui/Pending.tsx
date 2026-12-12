/** Inline marker for content awaiting verified information from MORAFY. */
export function Pending({ children }: { children: React.ReactNode }) {
  return (
    <span className="pending" title="Awaiting verified information from MORAFY">
      {children}
    </span>
  )
}
