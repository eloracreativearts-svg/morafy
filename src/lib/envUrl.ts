/**
 * Settings pasted into a hosting dashboard often pick up stray characters
 * (spaces, quotes, a trailing comma or slash). Clean them before use.
 */
export function cleanSetting(v: string | undefined): string {
  return (v ?? '')
    .trim()
    .replace(/^['"`]+|['"`]+$/g, '')
    .trim()
    .replace(/[\s,;]+$/g, '')
}

/** A base URL without trailing punctuation or slashes; '' if it isn't a valid http(s) address. */
export function cleanBaseUrl(v: string | undefined): string {
  const s = cleanSetting(v).replace(/[\s,;/]+$/g, '')
  try {
    const u = new URL(s)
    return u.protocol === 'https:' || u.protocol === 'http:' ? s : ''
  } catch {
    return ''
  }
}

/** Repairs image addresses saved while the base URL had a stray comma or semicolon, e.g. ".../morafy,/images/x.png". */
export function repairStoredUrl(u: string): string {
  return /^https?:\/\//.test(u) ? u.replace(/[,;]+\//g, '/') : u
}
