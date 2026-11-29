/**
 * Lists what the published pages and news still take from the old www.mofed.gov.et, so nothing breaks when this
 * site takes over the domain. An image counts as moved when a copy is in public/img (src/lib/localImages.ts);
 * a document when it has a file in the Media library (scripts/import-documents.ts).
 * Exits 1 while any document still points at the old site.
 *   npx payload run scripts/check-links.ts
 *   npx payload run scripts/check-links.ts -- --online     also asks the old site whether each remaining file is there
 * With --online, give Node the old site's missing intermediate certificate, as for scripts/import-documents.ts:
 *   NODE_EXTRA_CA_CERTS=scripts/certs/digicert-g5-tls-rsa4096-sha384-2021-ca1.pem npx payload run scripts/check-links.ts -- --online
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { local } from '../src/lib/localImages'

type Doc = { title?: string; file?: unknown; url?: string | null; format?: string | null }
type Item = { path?: string; documents?: Doc[] | null; imageUrl?: string | null; image?: unknown; images?: { image?: unknown; imageUrl?: string | null }[] | null }

const OLD = /^https?:\/\/(www\.)?mofed\.gov\.et\//i
const payload = await getPayload({ config })
const q = { overrideAccess: true as const, depth: 0, pagination: false as const, where: { _status: { equals: 'published' as const } } }
const items = [...(await payload.find({ collection: 'pages', ...q })).docs, ...(await payload.find({ collection: 'news', ...q })).docs] as unknown as Item[]

const onOld = new Map<string, string>() // old file address → format
let moved = 0, imagesLocal = 0
const imagesOld = new Set<string>()
for (const it of items) {
  for (const d of it.documents || []) {
    if (d.file) moved++
    else if (OLD.test(d.url || '')) onOld.set(d.url as string, (d.format || 'PDF').toUpperCase())
  }
  const pictures = [it.image ? null : it.imageUrl, ...(it.images || []).map((g) => (g.image ? null : g.imageUrl))]
  for (const u of pictures) {
    if (!u || !OLD.test(u)) continue
    if (local(u) !== u) imagesLocal++
    else imagesOld.add(u)
  }
}

const byFormat: Record<string, number> = {}
for (const f of onOld.values()) byFormat[f] = (byFormat[f] || 0) + 1
console.log(`Documents with a file here: ${moved}`)
console.log(`Files still on the old site: ${onOld.size} (${Object.entries(byFormat).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'})`)
console.log(`Images: ${imagesLocal} served from public/img, ${imagesOld.size} still on the old site`)
for (const u of [...imagesOld].slice(0, 20)) console.log('  image', u)

if (process.argv.includes('--online') && onOld.size) {
  const queue = [...onOld.keys()], gone: string[] = []
  let bytes = 0
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let u = queue.shift(); u; u = queue.shift()) {
      const r = await fetch(u, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(30000) }).catch(() => null)
      if (r?.ok) bytes += Number(r.headers.get('content-length') || 0)
      else gone.push(`${r ? r.status : 'no answer'} ${u}`)
    }
  }))
  console.log(`Old site: ${onOld.size - gone.length} files answer (${(bytes / 1024 / 1024).toFixed(0)} MB), ${gone.length} do not`)
  for (const g of gone) console.log('  missing', g)
}
process.exit(onOld.size ? 1 : 0)
