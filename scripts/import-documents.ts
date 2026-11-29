/**
 * Copies the PDFs that pages and news still link on the old www.mofed.gov.et into the Media library, points each
 * document at its new file, and adds a permanent redirect from the old file address, so links in search results and
 * on other sites keep working after this site takes over the domain. Run it after scripts/import-mofed.ts.
 * Every file gets the same checks as a staff upload (src/lib/uploadSafety.ts); a file that fails keeps its old link
 * and is listed at the end. PDFs only: the Media library does not accept Word, Excel, PowerPoint or RAR files.
 * Each document is linked as soon as its file is in (the page is read again first), so the run can be stopped at any
 * time and started again: documents that already have a file are skipped, and a file copied before is reused.
 * The old site is slow from outside Ethiopia (tens of KB/s), so a full run can take hours.
 * The old site does not send its intermediate certificate, which Node refuses, so give it DigiCert's public one:
 *   NODE_EXTRA_CA_CERTS=scripts/certs/digicert-g5-tls-rsa4096-sha384-2021-ca1.pem npx payload run scripts/import-documents.ts
 *   (add `-- --limit 20` to copy at most 20 new files, to try it)
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { MAX_UPLOAD_BYTES } from '../src/lib/uploadSafety'

type Doc = { id?: string; title?: string; file?: unknown; url?: string | null; format?: string | null }
type Item = { id: number | string; _status?: 'draft' | 'published' | null; documents?: Doc[] | null }
type Id = number | string
type Collection = 'pages' | 'news'

const OLD = /^https?:\/\/(www\.)?mofed\.gov\.et\//i
const at = process.argv.indexOf('--limit')
const LIMIT = at > 0 ? Number(process.argv[at + 1]) : Infinity
const payload = await getPayload({ config })
const sys = { overrideAccess: true as const, context: { seeding: true }, depth: 0 }
const isPdf = (d: Doc) => (d.format || 'PDF').toUpperCase() === 'PDF' || /\.pdf$/i.test(d.url || '')
const oldPath = (url: string) => decodeURIComponent(new URL(url).pathname)

// 1. Every old PDF address still in use, where it is used, and a title for the Media library.
const wanted = new Map<string, { title: string; usedBy: { c: Collection; id: Id }[] }>()
for (const c of ['pages', 'news'] as const) {
  const { docs } = await payload.find({ collection: c, draft: true, pagination: false, ...sys })
  for (const it of docs as unknown as Item[]) {
    for (const d of it.documents || []) {
      if (d.file || !OLD.test(d.url || '') || !isPdf(d)) continue
      const w = wanted.get(d.url as string) || { title: d.title || '', usedBy: [] }
      if (!w.usedBy.some((u) => u.c === c && u.id === it.id)) w.usedBy.push({ c, id: it.id })
      wanted.set(d.url as string, w)
    }
  }
}

// Database writes go one at a time; downloads run side by side.
let chain: Promise<unknown> = Promise.resolve()
const oneAtATime = <T,>(fn: () => Promise<T>): Promise<T> => { const p = chain.then(fn); chain = p.catch(() => undefined); return p }

let linked = 0
async function link(url: string, fileId: Id) {
  for (const { c, id } of wanted.get(url)?.usedBy || []) {
    // read it again just before writing: an editor may have changed it since the scan
    const it = (await payload.findByID({ collection: c, id, draft: true, ...sys }).catch(() => null)) as unknown as Item | null
    if (!it) continue
    let changed = false
    const documents = (it.documents || []).map((d) => {
      if (d.file || d.url !== url) return d
      changed = true; linked++
      return { ...d, file: fileId }
    })
    if (changed) await payload.update({ collection: c, id, data: { documents, _status: it._status || 'published' } as never, draft: it._status === 'draft', ...sys })
  }
}

// 2. Files copied on an earlier run: the redirect from the old address names the file.
const failed: string[] = []
let copied = 0, reused = 0, redirects = 0
const todo: string[] = []
for (const url of wanted.keys()) {
  const prev = (await payload.find({ collection: 'redirects', where: { from: { equals: oldPath(url) } }, limit: 1, ...sys })).docs[0]
  const name = prev ? decodeURIComponent(String(prev.to).split('/').pop() || '') : ''
  const m = name ? (await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, ...sys })).docs[0] : undefined
  if (m) { reused++; await link(url, m.id) } else if (todo.length < LIMIT) todo.push(url)
}
const total = todo.length
const beyondLimit = wanted.size - reused - total
console.log(`${wanted.size} old PDF addresses in use: ${reused} copied before, ${total} to copy now${beyondLimit ? `, ${beyondLimit} left for a later run` : ''}.`)

// 3. Copy the rest, linking each document as soon as its file is in.
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let url = todo.shift(); url; url = todo.shift()) {
    const res = await fetch(url, { signal: AbortSignal.timeout(15 * 60 * 1000) }).catch(() => null)
    if (!res?.ok) { failed.push(`download ${res ? res.status : 'failed'}: ${url}`); continue }
    const size = Number(res.headers.get('content-length') || 0)
    if (size > MAX_UPLOAD_BYTES) {
      await res.body?.cancel().catch(() => undefined)
      failed.push(`larger than the ${MAX_UPLOAD_BYTES / 1024 / 1024} MB upload limit (${(size / 1024 / 1024).toFixed(1)} MB): ${url}`); continue
    }
    let data: Buffer
    try { data = Buffer.from(await res.arrayBuffer()) } catch (e) { failed.push(`download ${(e as Error).name === 'TimeoutError' ? 'took over 15 minutes' : 'broke off'}: ${url}`); continue }
    const from = oldPath(url)
    const name = from.split('/').pop() || 'document.pdf'
    const title = wanted.get(url)?.title || name
    await oneAtATime(async () => {
      try {
        // no seeding flag on the file itself, so it is checked like any staff upload
        const m = await payload.create({ collection: 'media', data: { alt: title }, file: { data, mimetype: 'application/pdf', name, size: data.length }, overrideAccess: true, depth: 0 })
        copied++
        const to = m.url || `/api/media/file/${encodeURIComponent(String(m.filename))}`
        try { await payload.create({ collection: 'redirects', data: { from, to, permanent: true }, ...sys }); redirects++ } catch (e) { failed.push(`redirect not added (${(e as Error).message}): ${from}`) }
        await link(url, m.id)
        console.log(`[${copied + failed.length}/${total}] ${name}`)
      } catch (e) { failed.push(`${(e as Error).message}: ${url}`) }
    })
  }
}))
await chain

console.log(`Copied ${copied} PDFs (${reused} copied before), linked ${linked} documents, added ${redirects} redirects.`)
if (failed.length) console.log(`Not copied (${failed.length}); these keep their old link:\n  ` + failed.join('\n  '))
process.exit(0)
