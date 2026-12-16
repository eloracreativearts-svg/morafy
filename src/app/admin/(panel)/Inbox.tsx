import Link from 'next/link'
import { ObjectId } from 'mongodb'
import { dbConfigured, getDb } from '@/lib/server/db'
import { requirePermission } from '@/lib/server/auth'
import { inboxAction } from '../actions'
import styles from '../admin.module.css'
import { PagerLinks } from './Pager'

const STATUSES = [
  { value: 'new', label: 'New', cls: 'bad' },
  { value: 'in-progress', label: 'In progress', cls: 'warn' },
  { value: 'done', label: 'Done', cls: 'ok' },
  { value: 'archived', label: 'Archived', cls: 'ok' },
] as const

export type InboxRow = { _id: ObjectId; status?: string; createdAt?: Date; [k: string]: unknown }

const PAGE_SIZE = 20

const fmt = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })

/** Shared list for enquiries and job applications, with status filter and actions. */
export async function Inbox({
  collection,
  filter,
  page: pageParam,
  render,
}: {
  collection: 'enquiries' | 'applications'
  filter?: string
  page?: string
  render: (row: InboxRow) => { title: string; meta: (string | React.ReactNode)[]; body?: string }
}) {
  // Check the session and role here too: layouts are not re-run on client navigation.
  await requirePermission(collection)
  if (!dbConfigured()) return <p className={styles.notice}>The database is not connected yet, so submissions are only delivered by email or webhook.</p>
  let rows: InboxRow[] = []
  let counts: Record<string, number> = {}
  let total = 0
  const size = PAGE_SIZE
  let page = Math.max(1, Math.floor(Number(pageParam)) || 1)
  try {
    const col = (await getDb()).collection<InboxRow>(collection)
    const active = STATUSES.some((s) => s.value === filter) ? filter : undefined
    const query = active ? { status: active } : { status: { $ne: 'archived' } }
    total = await col.countDocuments(query)
    page = Math.min(page, Math.max(1, Math.ceil(total / size)))
    rows = await col
      .find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * size)
      .limit(size)
      .toArray()
    const agg = await col.aggregate<{ _id: string; n: number }>([{ $group: { _id: '$status', n: { $sum: 1 } } }]).toArray()
    counts = Object.fromEntries(agg.map((a) => [a._id, a.n]))
  } catch (err) {
    console.error('[admin] inbox read failed', err)
    return <p className={styles.notice}>Could not reach the database. Please try again shortly.</p>
  }
  const base = `/admin/${collection}`
  const pageHref = (p: number) => {
    const q = new URLSearchParams()
    if (filter) q.set('status', filter)
    if (p > 1) q.set('page', String(p))
    const qs = q.toString()
    return qs ? `${base}?${qs}` : base
  }
  return (
    <>
      <nav className={styles.filters} aria-label="Filter by status">
        <Link href={base} className={`${styles.filter} ${!filter ? styles.filterOn : ''}`}>
          All active
        </Link>
        {STATUSES.map((s) => (
          <Link key={s.value} href={`${base}?status=${s.value}`} className={`${styles.filter} ${filter === s.value ? styles.filterOn : ''}`}>
            {s.label} ({counts[s.value] ?? 0})
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <div className={styles.empty}>Nothing here yet.</div>
      ) : (
        <div className={styles.inbox}>
          {rows.map((row) => {
            const r = render(row)
            const status = STATUSES.find((s) => s.value === row.status) ?? STATUSES[0]
            const id = String(row._id)
            return (
              <article key={id} className={styles.item}>
                <div className={styles.itemHead}>
                  <span className={styles.itemName}>{r.title}</span>
                  <span className={styles.actions}>
                    <span className={styles[status.cls]}>{status.label}</span>
                    {row.createdAt && <span className={styles.hint}>{fmt.format(new Date(row.createdAt))}</span>}
                  </span>
                </div>
                <div className={styles.meta}>{r.meta.map((m, i) => (m ? <span key={i}>{m}</span> : null))}</div>
                {r.body && <p className={styles.body}>{r.body}</p>}
                <div className={styles.actions}>
                  {STATUSES.filter((s) => s.value !== status.value).map((s) => (
                    <form key={s.value} action={inboxAction}>
                      <input type="hidden" name="collection" value={collection} />
                      <input type="hidden" name="id" value={id} />
                      <input type="hidden" name="status" value={s.value} />
                      <button className={styles.btnSmall} type="submit">
                        Mark {s.label.toLowerCase()}
                      </button>
                    </form>
                  ))}
                  {status.value === 'archived' && (
                    <form action={inboxAction}>
                      <input type="hidden" name="collection" value={collection} />
                      <input type="hidden" name="id" value={id} />
                      <input type="hidden" name="op" value="delete" />
                      <button className={styles.btnDanger} type="submit">
                        Delete permanently
                      </button>
                    </form>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
      <PagerLinks page={page} pages={Math.max(1, Math.ceil(total / size))} total={total} size={size} href={pageHref} label={collection === 'enquiries' ? 'Enquiry pages' : 'Application pages'} />
    </>
  )
}
