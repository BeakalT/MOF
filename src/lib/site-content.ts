import 'server-only'
import fs from 'fs'
import path from 'path'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { HomeMedia, SiteContent, SiteIndex } from '@/site/design/site-data'
import { memo } from './siteCache'
import { safeHref } from './safeUrl'
import { dateLabel, docOut, isoDay, lexicalToBlocks, mediaUrl } from './content-shape'
import { ABOUT_PATH, MERGES, OUT_OF_MENU, PROGRAMMES, PROGRAMME_SECTIONS, VMV_PATHS, isMerged, programmeRoot } from './site-rules'

/**
 * The single door between the CMS and the public design.
 * Published content is read once, shaped exactly as the design expects, and cached until something changes in the admin.
 */
type Store = { navigation: any[]; pages: any[]; articles: any[]; documents: any[]; videos: any[]; homeMedia: HomeMedia; empty: Set<string> }

import { local } from './localImages'
export { local }
const imgOut = (i: any) => ({ url: local(mediaUrl(i.image, i.imageUrl)), alt: i.alt || '' })

export function pageOut(p: any) {
  const x = p.extra || {}
  const o: any = { title: p.title, path: p.path, group: p.section || '', source: p.sourceUrl || '', blocks: lexicalToBlocks(p.body), documents: (p.documents || []).map(docOut), images: (p.images || []).map(imgOut), available: p.available !== false }
  if (x.lastmod) o.lastmod = x.lastmod
  for (const k of ['links', 'people', 'children', 'videos', 'placeholder']) if (x[k] !== undefined) o[k] = x[k]
  if (p.items?.length) o.items = p.items.map((i: any) => ({ title: i.title, date: i.date || '', url: safeHref(i.url) || '', image: local(mediaUrl(i.image, i.imageUrl)), summary: i.summary || '', ...(i.category ? { category: i.category } : {}), ...(i.deadline ? { deadline: i.deadline } : {}) }))
  if (p.albums?.length) o.albums = p.albums.map((a: any) => ({ title: a.title, images: (a.images || []).map(imgOut) }))
  if (p.contact && (p.contact.address || p.contact.phones?.length || p.contact.emails?.length)) {
    o.contact = { ...(x.contactRaw || {}), address: p.contact.address || '', pobox: p.contact.pobox || '', phones: (p.contact.phones || []).map((n: any) => n.number), email: p.contact.emails?.[0]?.email || '', emails: (p.contact.emails || []).map((e: any) => e.email) }
  }
  return o
}
export function newsOut(n: any) {
  const date = dateLabel(n.date), dateISO = isoDay(n.date), image = local(mediaUrl(n.image, n.imageUrl))
  return {
    article: { title: n.title, path: n.path, group: n.section || 'News & Media', date, image, dateISO },
    page: { title: n.title, path: n.path, group: n.section || 'News & Media', source: n.sourceUrl || '', blocks: lexicalToBlocks(n.body), documents: (n.documents || []).map(docOut), images: (n.images || []).map(imgOut), available: true, date, image, dateISO },
  }
}

const isAmText = (t: string) => /[\u1200-\u137f]/.test(t)
/** A block that only names its section ("PPP Nesw", "FTA RESOURCES", "Get In Touch", a lone "Twitter"), not content. */
const isLabel = (t: string) => {
  const x = t.trim()
  return (x.split(/\s+/).length <= 3 && /news|nesw|resources?|get in touch/i.test(x)) || /^(twitter|linkedin|facebook|youtube)$/i.test(x)
}
/** The shape of a page as the loader shapes it (pageOut), as far as these rules need it. */
type PageLike = { path: string; title?: string; blocks?: { kind: string; text: string }[]; documents?: unknown[]; items?: { title?: string; url?: string; date?: string }[]; albums?: unknown[]; images?: { url?: string }[]; contact?: { address?: string; pobox?: string; phones?: string[]; emails?: string[] } | null; videos?: unknown; children?: unknown; people?: unknown; placeholder?: unknown }
const realBlocks = (p: PageLike) => (p.blocks || []).filter((b) => b.text && b.text.trim() && !isAmText(b.text) && !isLabel(b.text))
/** Pages with their own layout are never treated as empty. */
const OWN_LAYOUT = new Set(['/ministry-en/directorates/', '/ministry-en/our-structure/', ABOUT_PATH, '/minister-message/', '/ministers/', '/press-media/news/', '/press-media/photo-gallery/', '/press-media/video/', '/contact/'])
/** Nothing to show: no real text, documents, listings, photographs, contact details, videos or sub-pages. These leave the menu. */
export function isEmptyPage(p: PageLike): boolean {
  if (OWN_LAYOUT.has(p.path) || p.path.startsWith('/blog/')) return false
  if (p.placeholder) return true
  if ((p.documents || []).length || (p.items || []).length || (p.albums || []).length || p.contact || p.videos || p.children || p.people) return false
  if ((p.images || []).some((i) => !/mission|vision|value|icon|logo/i.test(i.url || ''))) return false
  return realBlocks(p).filter((b) => b.text.trim() !== String(p.title || '').trim()).reduce((n, b) => n + b.text.length, 0) < 40
}
const words = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean)
const trigrams = (t: string) => { const w = words(t); const out = new Set<string>(); for (let i = 0; i < Math.max(1, w.length - 2); i++) out.add(w.slice(i, i + 3).join(' ')); return out }
const toLocalPath = (u?: string) => { const x = (u || '').replace(/^https?:\/\/(www\.)?mofed\.gov\.et/, ''); return x && !x.endsWith('/') && !/\.[a-z0-9]{2,5}$/i.test(x) ? x + '/' : x }

const loadStore = memo('design-store', async (): Promise<Store> => {
  const payload = await getPayload({ config })
  const q = { overrideAccess: true as const, depth: 1, draft: false, pagination: false as const, where: { _status: { equals: 'published' } } }
  const [pages, news, videos, settings] = await Promise.all([
    payload.find({ collection: 'pages', sort: 'order', ...q }),
    payload.find({ collection: 'news', sort: '-date', ...q }),
    payload.find({ collection: 'videos', sort: 'order', overrideAccess: true, depth: 0, pagination: false }),
    payload.findGlobal({ slug: 'site-settings', overrideAccess: true, depth: 0 }),
  ])
  const s: any = settings
  // newest first; same-day stories keep their original order
  const shaped = news.docs.map((n: any) => ({ ...newsOut(n), order: n.order ?? 1e9 }))
    .sort((a, b) => b.article.dateISO.localeCompare(a.article.dateISO) || a.order - b.order)
  const pageList = pages.docs.map(pageOut)
  const empty = new Set<string>((pageList as PageLike[]).filter(isEmptyPage).map((p) => p.path))
  const inMenu = (path?: string) => !path || (!isMerged(path) && !OUT_OF_MENU.includes(path) && !empty.has(path))
  // blog pages sit where they were in the original list (after the site pages)
  const allPages = [...pageList, ...shaped.map((x) => x.page)]
  const gallery = pageList.find((p) => p.path === '/press-media/photo-gallery/')
  const vids = videos.docs.map((v: any) => ({ id: v.youtubeId, title: v.title, author: v.author || 'MoF, Ethiopia', thumbnail: local(`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`), available: true }))
  const hm = s.homeMedia || {}
  return {
    // merged, empty and thin pages leave the menu (lib/site-rules.ts)
    navigation: (s.navigation || []).map((sec: { children?: { path?: string; title?: string }[] }) => ({ ...sec, children: (sec.children || []).filter((c) => inMenu(c.path)) })),
    pages: allPages,
    articles: shaped.map((x) => x.article),
    documents: [],
    videos: vids.map((v) => ({ id: v.id, title: v.title })),
    homeMedia: {
      verifiedAt: hm.verifiedAt || '',
      message: hm.message || {},
      videoSource: hm.videoSource || '',
      albums: (gallery?.albums || []).map((a: any) => ({ title: a.title, images: a.images.map((im: any, i: number) => ({ url: im.url, thumbnail: im.url, alt: im.alt || `${a.title} — official photograph ${i + 1}` })) })),
      videos: vids,
    },
    _extraDocs: s.extraDocuments || [],
    empty,
  } as Store & { _extraDocs: any[] }
})

const norm = (p: string) => (p.endsWith('/') ? p : p + '/')

/** Everything the site frame (header, home page, search) needs. */
export const getSiteIndex = cache(async (): Promise<SiteIndex> => {
  const s = (await loadStore()) as Store & { _extraDocs: any[] }
  const docs = new Map<string, any>()
  for (const p of s.pages) for (const d of p.documents || []) if (!docs.has(d.url)) docs.set(d.url, { title: d.title, url: d.url, format: d.format })
  for (const d of s._extraDocs) if (!docs.has(d.url)) docs.set(d.url, d)
  const listed = s.pages.filter((p) => !isMerged(p.path) && !s.empty.has(p.path))
  return { navigation: s.navigation, pages: listed.map((p) => ({ title: p.title, path: p.path, group: p.group })), articles: s.articles, documents: [...docs.values()] }
})

/* What the site frame needs on first render when the page is not the home page. The full index follows from /site-data/index. */
const DOC_KEYS = ['1118', '1125', 'part one', 'macroeconomic__structural', 'mid_year_review_2025', 'proclamation_part_one']
const ARTICLE_KEYS = ['horn of africa', 'ifad14', 'imf reaches staff level', 'italy', 'wto', 'agreement in principle', 'favourable comparability']
export async function getFrameIndex(path: string): Promise<SiteIndex & { partial?: boolean }> {
  const full = await getSiteIndex()
  const docs = full.documents.filter((d) => /complaint|budget speech/i.test(d.title) || DOC_KEYS.some((k) => d.url.toLowerCase().includes(k)))
  // the home page picks its stories from the whole list; other pages need only a handful
  const arts = path === '/' ? full.articles : full.articles.filter((a, i) => i < 6 || ARTICLE_KEYS.some((k) => a.title.toLowerCase().includes(k)))
  return { navigation: full.navigation, pages: [], articles: arts, documents: docs, partial: true }
}

export async function getHomeMedia(): Promise<HomeMedia> {
  return (await loadStore()).homeMedia
}

export async function findPage(path: string) {
  return (await loadStore()).pages.find((p) => p.path === norm(path))
}
export async function knownPath(path: string) {
  return !!(await findPage(path))
}

/** A redirect from Search (SEO) → Redirects for an address with no page, tried with and without its trailing slash. */
export async function findRedirect(path: string): Promise<{ to: string; permanent: boolean } | null> {
  const payload = await getPayload({ config })
  const bare = path.length > 1 ? path.replace(/\/$/, '') : path
  const r = (await payload.find({ collection: 'redirects', where: { from: { in: [path, bare] } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  return r?.to ? { to: r.to, permanent: r.permanent !== false } : null
}

/**
 * A programme page: its own text, then the sub-pages folded into it (lib/site-rules.ts MERGES) as sections,
 * then links to sub-pages that keep their own address. Text already on the programme page is not repeated.
 */
function programmeFor(s: Store, root: string) {
  const info = PROGRAMMES[root]
  const parent = s.pages.find((p) => p.path === root)
  if (!info || !parent) return undefined
  const known = trigrams(realBlocks(parent).map((b) => b.text).join(' \n '))
  const dup = (t: string) => { const g = trigrams(t); let hit = 0; g.forEach((x) => { if (known.has(x)) hit++ }); return g.size > 0 && hit / g.size >= 0.8 }
  const newsPaths = new Set((s.articles as { path: string }[]).map((a) => a.path))
  type Part = { from: string; blocks: { kind: string; text: string }[]; contact: PageLike['contact']; items: { title: string; date: string; path: string; url: string }[] }
  const parts: Record<string, Part[]> = {}
  for (const [from, to] of Object.entries(MERGES)) {
    if (!to.startsWith(root + '#')) continue
    const child = (s.pages as PageLike[]).find((p) => p.path === from)
    if (!child) continue
    const id = to.split('#')[1]
    const blocks = realBlocks(child)
    const contact = child.contact || null
    const inContact = (t: string) => !!contact && [contact.address, contact.pobox, ...(contact.phones || []), ...(contact.emails || [])].some((v) => !!v && words(v).join(' ') === words(t).join(' '))
    const items = (child.items || []).filter((i) => i.title && !isAmText(i.title)).map((i) => {
      const local = toLocalPath(i.url)
      return { title: i.title || '', date: i.date || '', path: newsPaths.has(local) ? local : '', url: newsPaths.has(local) ? '' : i.url || '' }
    })
    ;(parts[id] ||= []).push({
      from,
      blocks: blocks.every((b) => dup(b.text)) ? [] : blocks.filter((b) => !inContact(b.text)),
      contact,
      items,
    })
  }
  const sections = PROGRAMME_SECTIONS.filter((sec) => sec.id === 'about' || sec.id === 'documents' || parts[sec.id]?.length).map((sec) => {
    const own = parts[sec.id] || []
    return {
      id: sec.id,
      label: sec.label,
      blocks: own.flatMap((x) => x.blocks),
      contact: own.map((x) => x.contact).find(Boolean) || null,
      items: own.flatMap((x) => x.items),
    }
  })
  // sub-pages with their own text keep their address; they are listed under the sections
  const more = s.pages
    .filter((p) => p.path.startsWith(root) && p.path !== root && p.path.slice(root.length).split('/').filter(Boolean).length === 1 && !isMerged(p.path) && !s.empty.has(p.path) && !isAmText(p.title))
    .map((p) => ({ title: p.title, path: p.path }))
  return { root, name: info.name, short: info.short, sections, more }
}

/** One page in full, its sub-pages' document lists, and titles only for the rest. */
export async function getPageContent(path: string, draft?: any): Promise<SiteContent> {
  const s = await loadStore()
  const here = norm(path)
  const list = draft && !s.pages.some((p) => p.path === here) ? [...s.pages, draft] : s.pages
  const current = draft || list.find((p) => p.path === here)
  // other pages travel as addresses only (the design checks whether a listed link is one of ours); news addresses only where a list can link to them
  const needsNews = !!current?.items?.length
  const pages = list.flatMap((p) => {
    if (p.path === here) return [current]
    if (here === ABOUT_PATH && VMV_PATHS.includes(p.path)) return [p] // About us shows Vision, Mission and Values in full
    if (p.path.startsWith(here) && here !== '/') return [{ title: p.title, path: p.path, group: p.group, documents: p.documents || [], blocks: [], images: [] }]
    if (!needsNews && p.path.startsWith('/blog/')) return []
    return [{ path: p.path }]
  })
  // the full news list only where it is listed; elsewhere the latest few (the "More from the Ministry" strip) and this story
  const listing = ['/press-media/', '/press-media/news/', '/press-media/archive/'].includes(here)
  let articles = listing ? s.articles : s.articles.filter((a, i) => i < 8 || a.path === here)
  if (draft?.date !== undefined && here.startsWith('/blog/')) {
    const a = { title: draft.title, path: here, group: draft.group, date: draft.date, image: draft.image, dateISO: draft.dateISO }
    articles = [a, ...articles.filter((x) => x.path !== here)].sort((x, y) => (y.dateISO || '').localeCompare(x.dateISO || ''))
  }
  // photo stories fold into the gallery as one more album (the page redirects there)
  if (here === '/press-media/photo-gallery/') {
    const stories = s.pages.find((p) => p.path === '/press-media/photo-news/')
    if (stories?.images?.length) {
      const dates = realBlocks(stories).map((b) => b.text).filter((t) => /^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(t))
      const i = pages.findIndex((p) => p.path === here)
      if (i >= 0) pages[i] = { ...pages[i], albums: [...(pages[i].albums || []), { title: stories.title, note: dates.join(' · '), images: stories.images }] }
    }
  }
  const root = programmeRoot(here)
  return { navigation: s.navigation, pages, articles, documents: s.documents, videos: s.videos, empty: [...s.empty], programme: root ? programmeFor(s, root) : undefined }
}
