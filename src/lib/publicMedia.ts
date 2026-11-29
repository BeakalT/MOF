import type { Payload, Where } from 'payload'
import { collect } from './mediaUsage'
import { memo } from './siteCache'

/**
 * Which uploaded files a visitor may download: only files used by content the public site already shows.
 *
 * - The published version of pages and news stories: main image, photo gallery, album and listing photos,
 *   a document row's file, the SEO image, and images or file links inside the published text.
 * - The site settings (home page media, default sharing image).
 * - A file address written into that content (for example "/api/media/file/report.pdf" in a document link),
 *   so pages that link to an upload by its address keep working.
 *
 * Draft saves never change the main record of a page (Payload writes them to the versions table only), so the
 * main record of a published page is its published version. Files added only in a draft stay private until publish.
 * Image sizes of an allowed file are allowed too: Payload matches them against the same media document.
 *
 * Computed once and kept with the rest of the cached site; any change in the admin clears it (hooks/revalidate.ts).
 */
export type PublicMedia = { ids: (string | number)[]; filenames: string[] }

const PUBLIC_COLLECTIONS = ['pages', 'news'] as const
const PUBLIC_GLOBALS = ['site-settings'] as const
const FILE_ADDRESS = /\/api\/media\/file\/([^"'?#\s)<>\\]+)/g

async function compute(payload: Payload): Promise<PublicMedia> {
  const ids = new Set<string>()
  const filenames = new Set<string>()
  const addresses = (value: unknown) => {
    for (const m of JSON.stringify(value ?? null).matchAll(FILE_ADDRESS)) {
      try { filenames.add(decodeURIComponent(m[1])) } catch { filenames.add(m[1]) }
    }
  }
  for (const slug of PUBLIC_COLLECTIONS) {
    const fields = payload.collections[slug]?.config.fields
    if (!fields) continue
    for (let page = 1; ; page++) {
      // draft: false reads the main records; only those whose published version is live count
      const r = await payload.find({ collection: slug, depth: 0, limit: 200, page, draft: false, overrideAccess: true, pagination: true, where: { _status: { equals: 'published' } } })
      for (const doc of r.docs) { collect(fields, doc, ids); addresses(doc) }
      if (!r.hasNextPage) break
    }
  }
  for (const slug of PUBLIC_GLOBALS) {
    const config = payload.config.globals.find((g) => g.slug === slug)
    if (!config) continue
    const doc = await payload.findGlobal({ slug, depth: 0, draft: false, overrideAccess: true }).catch(() => null)
    if (doc) { collect(config.fields, doc, ids); addresses(doc) }
  }
  const asId = (id: string) => (payload.db.defaultIDType === 'number' ? Number(id) : id)
  return { ids: [...ids].map(asId), filenames: [...filenames] }
}

export const publicMedia = (payload: Payload): Promise<PublicMedia> => memo('public-media', () => compute(payload))()

/**
 * The constraint for a visitor's file download, used by the media read check. Payload adds the requested file name
 * (the original or any image size) to it, so a file is served only when it is one of these. `false` when nothing is public.
 */
export async function publicMediaWhere(payload: Payload): Promise<Where | false> {
  const { ids, filenames } = await publicMedia(payload)
  const sizes = (payload.collections.media?.config.upload && typeof payload.collections.media.config.upload === 'object' ? payload.collections.media.config.upload.imageSizes || [] : []).map((s) => s.name)
  const or: Where[] = []
  if (ids.length) or.push({ id: { in: ids } })
  if (filenames.length) {
    or.push({ filename: { in: filenames } })
    for (const name of sizes) or.push({ [`sizes.${name}.filename`]: { in: filenames } })
  }
  return or.length ? { or } : false
}
