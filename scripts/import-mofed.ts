/**
 * Loads the content captured from www.mofed.gov.et (src/site/data/*.json) into the CMS, published.
 * Safe to run again: existing pages and stories are updated by their web address, nothing is duplicated.
 *   npx payload run scripts/import-mofed.ts
 */
import { getPayload } from 'payload'
import fs from 'fs'
import path from 'path'
import config from '../src/payload.config'
import { blocksToLexical, docIn } from '../src/lib/content-shape'

const DATA = path.resolve(process.cwd(), 'src/site/data')
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'))
const official = read('official-content.json')
const siteIndex = read('site-index.json')
const homeMedia = read('home-media.json')

const payload = await getPayload({ config })
const sys = { overrideAccess: true as const, context: { seeding: true }, depth: 0 }

const img = (i: any) => ({ imageUrl: i.url, alt: i.alt || undefined })
const byPath = async (collection: 'pages' | 'news', p: string) => (await payload.find({ collection, where: { path: { equals: p } }, limit: 1, draft: true, ...sys })).docs[0]

async function upsert(collection: 'pages' | 'news', data: any) {
  const ex = await byPath(collection, data.path)
  if (ex) await payload.update({ collection, id: ex.id, data: { ...data, _status: 'published' }, ...sys })
  else await payload.create({ collection, data: { ...data, _status: 'published' }, ...sys })
}

const articles = new Map<string, any>(official.articles.map((a: any) => [a.path, a]))
let pages = 0, news = 0
const t0 = Date.now()
for (const [order, p] of official.pages.entries()) {
  const common = {
    title: p.title,
    path: p.path,
    section: p.group,
    body: blocksToLexical(p.blocks || []),
    documents: (p.documents || []).map(docIn),
    images: (p.images || []).map(img),
    sourceUrl: p.source,
    order,
  }
  if (p.path.startsWith('/blog/')) {
    const a = articles.get(p.path) || p
    await upsert('news', { ...common, date: (a.dateISO || p.dateISO || '2000-01-01') + 'T12:00:00.000Z', imageUrl: a.image || undefined, section: p.group || 'News & Media' })
    news++
  } else {
    const { title, path: _p, group, source, blocks, documents, images, available, lastmod, items, albums, contact, ...rest } = p
    await upsert('pages', {
      ...common,
      available: available !== false,
      items: (items || []).map((i: any) => ({ title: i.title, url: i.url, date: i.date, deadline: i.deadline, summary: i.summary, category: i.category, imageUrl: i.image || undefined })),
      albums: (albums || []).map((a: any) => ({ title: a.title, images: (a.images || []).map((x: any) => ({ imageUrl: x.url, alt: x.alt || undefined })) })),
      contact: contact ? { address: contact.address, pobox: contact.pobox, phones: (contact.phones || []).map((n: string) => ({ number: n })), emails: (contact.email ? [contact.email] : []).map((e: string) => ({ email: e })) } : undefined,
      extra: { lastmod, ...rest, contactRaw: contact },
    })
    pages++
  }
  if ((pages + news) % 50 === 0) console.log(`  ${pages + news} of ${official.pages.length}…`)
}

for (const [i, v] of homeMedia.videos.entries()) {
  const ex = (await payload.find({ collection: 'videos', where: { youtubeId: { equals: v.id } }, limit: 1, ...sys })).docs[0]
  const data = { title: v.title || v.id, youtubeId: v.id, author: v.author, order: i }
  if (ex) await payload.update({ collection: 'videos', id: ex.id, data, ...sys })
  else await payload.create({ collection: 'videos', data, ...sys })
}

// Menu structure and the few documents that are listed site-wide but not on any page.
const onPages = new Set(official.pages.flatMap((p: any) => (p.documents || []).map((d: any) => d.url)))
const extraDocuments = siteIndex.documents.filter((d: any) => !onPages.has(d.url))
await payload.updateGlobal({ slug: 'site-settings', data: { email: 'infopr@mofed.gov.et', phones: [{ number: '+251 111 552 015' }], address: [{ line: 'Addis Ababa, Ethiopia' }], navigation: official.navigation, homeMedia: { verifiedAt: homeMedia.verifiedAt, message: homeMedia.message, videoSource: homeMedia.videoSource }, extraDocuments } as any, ...sys })

console.log(`Done in ${Math.round((Date.now() - t0) / 1000)}s: ${pages} pages, ${news} news stories, ${homeMedia.videos.length} videos, ${extraDocuments.length} site-wide documents.`)
process.exit(0)
