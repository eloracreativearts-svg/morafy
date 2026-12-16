import 'server-only'
import { Readable } from 'node:stream'
import { Client } from 'basic-ftp'
import { cleanBaseUrl, cleanSetting } from './envUrl'

/**
 * File storage over FTP, mirroring the Elora setup (basic-ftp, secure FTP).
 * Files go into FTP_BASE_DIR (default "/morafy") and are served from FTP_PUBLIC_URL,
 * e.g. https://storage.example.com/eloraftp/morafy.
 * Credentials come only from environment variables, never from code.
 */
const env = () => ({
  host: cleanSetting(process.env.FTP_HOST).replace(/^s?ftps?:\/\//, '').replace(/\/+$/, ''),
  user: cleanSetting(process.env.FTP_USER),
  // The password is used exactly as set (only surrounding spaces and line breaks removed).
  password: process.env.FTP_PASSWORD?.trim(),
  port: Number(cleanSetting(process.env.FTP_PORT)) || 21,
  secure: cleanSetting(process.env.FTP_SECURE).toLowerCase() !== 'false',
  baseDir: `/${(cleanSetting(process.env.FTP_BASE_DIR) || '/morafy').replace(/^\/+|[,;/]+$/g, '')}`,
  publicUrl: cleanBaseUrl(process.env.FTP_PUBLIC_URL),
})

export function storageConfigured() {
  const e = env()
  return Boolean(e.host && e.user && e.password && e.publicUrl)
}

/** Uploads bytes to `relPath` under the base folder and returns the public URL. */
export async function storeFile(relPath: string, bytes: Buffer): Promise<string> {
  const e = env()
  if (!storageConfigured()) throw new Error('File storage is not configured.')
  const clean = relPath.replace(/^\/+/, '').replace(/\.\.+/g, '.')
  const dir = `${e.baseDir}/${clean.split('/').slice(0, -1).join('/')}`.replace(/\/+$/, '')
  const client = new Client(20000)
  try {
    await client.access({
      host: e.host,
      user: e.user,
      password: e.password,
      port: e.port,
      secure: e.secure,
      secureOptions: { rejectUnauthorized: process.env.FTP_TLS_REJECT_UNAUTHORIZED !== 'false' },
    })
    await client.ensureDir(dir)
    await client.uploadFrom(Readable.from(bytes), `${e.baseDir}/${clean}`)
  } finally {
    client.close()
  }
  return `${e.publicUrl}/${clean}`
}

/** Safe file name: timestamp + slug + original extension. */
export function safeFileName(original: string, hint = 'file') {
  const dot = original.lastIndexOf('.')
  const ext = dot >= 0 ? original.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, '') : ''
  const base = (hint || original.slice(0, dot)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file'
  return `${Date.now()}-${base}${ext}`
}
