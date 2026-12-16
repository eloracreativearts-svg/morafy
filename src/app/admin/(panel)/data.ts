import 'server-only'
import type { CmsDoc } from '@/content/cms'
import { readCmsDoc } from '@/lib/server/cms'
import { requireAdmin, requirePermission } from '@/lib/server/auth'
import type { Permission } from '@/lib/roles'

/** Reads the saved admin content straight from MongoDB (never cached in the admin). */
export async function loadCms(permission?: Permission): Promise<{ doc: CmsDoc; error: string | null }> {
  // Check the session (and role) here too: layouts are not re-run on client navigation.
  if (permission) await requirePermission(permission)
  else await requireAdmin()
  try {
    return { doc: (await readCmsDoc()) ?? {}, error: null }
  } catch (err) {
    console.error('[admin] could not read content', err)
    return { doc: {}, error: 'This section couldn’t load right now, so changes can’t be saved. Please try again in a moment.' }
  }
}

export const DEMO = process.env.NEXT_PUBLIC_DEMO_IMAGES === 'true'
