import 'server-only'
import { repairStoredUrl } from '@/lib/envUrl'
import { unstable_cache } from 'next/cache'
import { resolveContent, type CmsDoc } from '@/content/cms'
import { dbConfigured, getDb } from './db'

export const CMS_TAG = 'cms'

export async function readCmsDoc(): Promise<CmsDoc | null> {
  if (!dbConfigured()) return null
  const db = await getDb()
  const doc = await db.collection<CmsDoc & { _id: string }>('content').findOne({ _id: 'site' })
  if (!doc) return null
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, ...rest } = doc
  // Repair image addresses saved while FTP_PUBLIC_URL had a stray trailing comma.
  return JSON.parse(JSON.stringify(rest), (_k, v) => (typeof v === 'string' ? repairStoredUrl(v) : v)) as CmsDoc
}

const cachedDoc = unstable_cache(
  async () => {
    try {
      return await readCmsDoc()
    } catch (err) {
      console.error('[cms] read failed, using defaults', err)
      return null
    }
  },
  ['morafy-cms-site'],
  { tags: [CMS_TAG] },
)

/** Content for public pages: cached, refreshed whenever the admin saves. */
export async function getContent() {
  return resolveContent(await cachedDoc())
}

export async function saveCmsSection<K extends keyof CmsDoc>(key: K, value: CmsDoc[K]) {
  const db = await getDb()
  await db
    .collection<CmsDoc & { _id: string }>('content')
    .updateOne({ _id: 'site' }, { $set: { [key]: value, updatedAt: new Date().toISOString() } }, { upsert: true })
}

export async function resetCmsSection(key: keyof CmsDoc) {
  const db = await getDb()
  await db.collection<CmsDoc & { _id: string }>('content').updateOne({ _id: 'site' }, { $unset: { [key]: '' } })
}
