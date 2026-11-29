import fs from 'fs'
import path from 'path'
import { safeImageSrc } from './safeUrl'

/** Shown when an image has no copy on this server. The content security policy allows same-site images only
    (src/proxy.ts img-src 'self'), so an old-site or YouTube address would be blocked anyway. */
export const IMG_PLACEHOLDER = '/images/placeholder-photo.svg'

/* Images saved on this server (public/img, filled by scripts/fetch_images.py) are used instead of the old website's copies. */
const IMG_ROOT = path.join(process.cwd(), 'public', 'img')
let localImages: Set<string> | null = null
export function local(url?: string | null): string {
  if (!url) return ''
  if (!/^https?:\/\//.test(url)) return safeImageSrc(url) || '' // a path on this site; data:, javascript: and the like are dropped
  if (!localImages) {
    localImages = new Set()
    const walk = (d: string) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(path.join(d, e.name)) : localImages!.add(path.join(d, e.name)) }
    try { walk(IMG_ROOT) } catch { /* no local copies yet */ }
  }
  try {
    const u = new URL(url.replace('/filer_public_thumbnails/', '/').replace(/__\d+x\d+.*$/, ''))
    const rel = path.join(u.hostname, decodeURIComponent(u.pathname))
    if (localImages.has(path.join(IMG_ROOT, rel))) return '/img/' + rel.split(path.sep).join('/')
  } catch { /* not a URL */ }
  return IMG_PLACEHOLDER // never a remote address: it would break the page's content security policy
}
