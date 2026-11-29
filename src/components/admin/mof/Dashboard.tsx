import React from 'react'
import fs from 'fs'
import path from 'path'
import { adminUrl } from '@/lib/adminRoute'
import { BACKUP_DIR, DATA_DIR } from '@/lib/paths'
import { passedTwoFactor } from '@/lib/twoFactor'
import { summarize } from '@/lib/auditSummary'
import { local } from '@/lib/localImages'
import { mediaUrl } from '@/lib/content-shape'
import { ActivityTabs, RangeChart, CommandBar, CountUp, LiveClock, LiveRefresh, Spotlight, PublishRow, LayoutEditor, DropUpload, type Act, type Point } from './Islands'
import { Icon } from './icons'
import './dash.css'

/**
 * The Ministry's admin home: a bento of what matters today, shaped by the signed-in person's role.
 * Everything is read on the server. The range switch, activity tabs, command bar, publishing row, layout editor and file drop run in the browser.
 */
const TZ = 'Africa/Addis_Ababa'
const DAY = 864e5
const nowMs = () => Date.now() // read once per request on the server
const keyOf = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TZ })
const ROLE_LABEL: Record<string, string> = { admin: 'Super Admin', publisher: 'Publisher', editor: 'Editor', seo: 'SEO Manager', auditor: 'Auditor' }
const initials = (s?: string) => String(s || '').replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?'
const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`
const ago = (iso?: string) => {
  if (!iso) return ''
  const m = Math.max(0, Math.round((nowMs() - new Date(iso).getTime()) / 60000))
  if (m < 1) return 'just now'; if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24); return d === 1 ? 'yesterday' : `${d} days ago`
}
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
const delta = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 100) : null)

function spark(values: number[], w = 120, h = 34) {
  const max = Math.max(1, ...values)
  const step = values.length > 1 ? w / (values.length - 1) : w
  return values.map((v, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(1)} ${(h - 3 - (v / max) * (h - 6)).toFixed(1)}`).join(' ')
}

export default async function MofDashboard(props: any) {
  const { payload, user } = props
  if (!passedTwoFactor(payload, user)) return null // the page renders once before the code screen: show nothing until the code is entered
  const role: string = user?.role || 'editor'
  const isAdmin = role === 'admin'
  const canEdit = ['admin', 'publisher', 'editor'].includes(role)
  const canApprove = ['admin', 'publisher'].includes(role)
  const seesVisits = ['admin', 'publisher', 'auditor'].includes(role) // the roles PageViews lets read (src/collections/PageViews.ts)
  const seesTeam = ['admin', 'auditor'].includes(role) // the roles Users lets list every account (src/collections/Users.ts)
  const seesTrail = ['admin', 'auditor'].includes(role)
  const sys = { overrideAccess: true as const, depth: 0, pagination: false as const }
  const now = new Date()

  const reviewWhere = { reviewStatus: { in: ['in_review', 'changes_requested'] } }
  const [revPages, revNews, myDrafts, pagesLive, newsLive, newsAll, users, views, trail, media, jobs] = await Promise.all([
    payload.find({ collection: 'pages', draft: true, where: reviewWhere, ...sys, limit: 100 }),
    payload.find({ collection: 'news', draft: true, where: reviewWhere, ...sys, limit: 100 }),
    canEdit ? Promise.all(['pages', 'news'].map((c) => payload.find({ collection: c, draft: true, where: { and: [{ _status: { equals: 'draft' } }, { lastEditor: { equals: user.email } }] }, sort: '-updatedAt', ...sys, limit: 6 }).then((r: any) => r.docs.map((d: any) => ({ ...d, _c: c }))))).then((a) => a.flat()) : Promise.resolve([]),
    payload.count({ collection: 'pages', where: { _status: { equals: 'published' } }, overrideAccess: true }),
    payload.count({ collection: 'news', where: { _status: { equals: 'published' } }, overrideAccess: true }),
    payload.find({ collection: 'news', where: { _status: { equals: 'published' } }, sort: '-date', ...sys, depth: 1, limit: 400, select: { title: true, date: true, image: true, imageUrl: true, path: true, category: true } }),
    seesTeam ? payload.find({ collection: 'users', ...sys, overrideAccess: false, user, limit: 200, select: { name: true, email: true, role: true, lastLoginAt: true, hasTotp: true } }) : Promise.resolve({ docs: [] }),
    seesVisits ? payload.find({ collection: 'page-views', where: { day: { greater_than_equal: keyOf(new Date(nowMs() - 179 * DAY)) } }, ...sys, overrideAccess: false, user, limit: 50000 }) : Promise.resolve({ docs: [] }),
    seesTrail ? payload.find({ collection: 'audit-log', sort: '-createdAt', ...sys, limit: 60 }) : Promise.resolve({ docs: [] }),
    ['admin', 'publisher', 'seo'].includes(role) ? payload.find({ collection: 'media', ...sys, limit: 2000, select: { alt: true, mimeType: true } }) : Promise.resolve({ docs: [] }),
    payload.find({ collection: 'payload-jobs', where: { and: [{ taskSlug: { equals: 'schedulePublish' } }, { completedAt: { exists: false } }] }, ...sys, limit: 50 }).catch(() => ({ docs: [] })),
  ])

  /* approvals */
  const queue = [...revPages.docs.map((d: any) => ({ ...d, _c: 'pages' })), ...revNews.docs.map((d: any) => ({ ...d, _c: 'news' }))]
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
  const waiting = queue.filter((d) => d.reviewStatus === 'in_review')
  const returned = queue.filter((d) => d.reviewStatus === 'changes_requested' && d.lastEditor === user.email)

  /* publishing rhythm */
  const news = newsAll.docs as any[]
  const monthKey = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TZ }).slice(0, 7)
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 15); return { key: monthKey(d), label: d.toLocaleDateString('en-GB', { month: 'short' }) } })
  const perMonth = months.map((m) => news.filter((n) => String(n.date).slice(0, 7) === m.key).length)
  const thisMonth = perMonth[11], lastMonth = perMonth[10]
  const weekAgo = nowMs() - 7 * DAY
  const thisWeek = news.filter((n) => +new Date(n.date) > weekAgo).length
  const avgWeek = Math.max(1, Math.round(perMonth.slice(0, 11).reduce((a, b) => a + b, 0) / 47))

  /* visits */
  const perDay = new Map<string, number>(), perPath = new Map<string, number>()
  for (const v of views.docs as any[]) {
    perDay.set(v.day, (perDay.get(v.day) || 0) + v.views)
    if (+new Date(v.day) > nowMs() - 30 * DAY) perPath.set(v.path, (perPath.get(v.path) || 0) + v.views)
  }
  const series: Point[] = Array.from({ length: 180 }, (_, i) => { const d = new Date(nowMs() - (179 - i) * DAY); const k = keyOf(d); return { key: k, label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: TZ }), n: perDay.get(k) || 0 } })
  const v30 = series.slice(-30).reduce((a, p) => a + p.n, 0), vPrev = series.slice(-60, -30).reduce((a, p) => a + p.n, 0)
  const titles = new Map<string, string>()
  const topPaths = [...perPath.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  if (topPaths.length) {
    const found = await payload.find({ collection: 'pages', where: { path: { in: topPaths.map(([p]) => p) } }, ...sys, limit: 10, select: { title: true, path: true } })
    for (const d of found.docs as any[]) titles.set(d.path, d.title)
    for (const n of news) if (topPaths.some(([p]) => p === n.path)) titles.set(n.path, n.title)
  }
  const maxTop = Math.max(1, ...topPaths.map(([, n]) => n))

  /* team */
  const team = (users.docs as any[]).map((u) => ({ id: u.id, name: u.name || u.email || 'Unnamed account', role: u.role, recent: u.lastLoginAt && nowMs() - +new Date(u.lastLoginAt) < DAY, last: u.lastLoginAt, totp: !!u.hasTotp }))
    .sort((a, b) => +new Date(b.last || 0) - +new Date(a.last || 0))
  const onlineToday = team.filter((t) => t.recent)

  /* health */
  const allPages = await payload.find({ collection: 'pages', where: { _status: { equals: 'published' } }, ...sys, limit: 1000, select: { seo: true } })
  const withDesc = (allPages.docs as any[]).filter((p) => (p.seo?.description || '').trim()).length
  const images = (media.docs as any[]).filter((m) => /^image\//.test(m.mimeType || ''))
  const withAlt = images.filter((m) => (m.alt || '').trim()).length
  const recentNews = news.slice(0, 60)
  const withPhoto = recentNews.filter((n) => mediaUrl(n.image, n.imageUrl)).length
  const rings = [
    ['admin', 'publisher', 'seo'].includes(role) && { label: 'Search descriptions', note: `${withDesc} of ${allPages.docs.length} pages`, value: pct(withDesc, allPages.docs.length), href: adminUrl('/collections/pages') },
    ['admin', 'publisher', 'editor'].includes(role) && { label: 'Articles with a photo', note: `latest ${recentNews.length}`, value: pct(withPhoto, recentNews.length), href: adminUrl('/collections/news') },
    images.length > 0 && ['admin', 'publisher', 'seo'].includes(role) && { label: 'Photos described', note: `${withAlt} of ${images.length}`, value: pct(withAlt, images.length), href: adminUrl('/collections/media') },
    isAdmin && { label: 'Two-factor sign-in', note: `${team.filter((t) => t.totp).length} of ${team.length} accounts`, value: pct(team.filter((t) => t.totp).length, team.length), href: adminUrl('/collections/users') },
  ].filter(Boolean) as { label: string; note: string; value: number; href: string }[]

  let backup = ''
  try { const f = fs.readdirSync(BACKUP_DIR).filter((n) => n.startsWith('mof-')).sort().pop(); if (f) backup = ago(new Date(fs.statSync(path.join(BACKUP_DIR, f)).mtimeMs).toISOString()) } catch { /* no backups folder here */ }

  /* service status */
  let maintenance = false
  try { maintenance = !!JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'maintenance.json'), 'utf8')).enabled } catch { /* off */ }
  let imgCount = 0
  try { const walk = (d: string): number => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? walk(path.join(d, e.name)) : 1), 0); imgCount = walk(path.join(process.cwd(), 'public', 'img')) } catch { /* not saved yet */ }
  const lastPublish = (trail.docs as any[]).find((e) => e.action === 'publish')?.createdAt || news[0]?.date
  const status = [
    { ok: !maintenance, label: 'Website', value: maintenance ? 'Maintenance page is showing' : 'Open to visitors', href: adminUrl('/globals/site-settings') },
    { ok: true, label: 'Last change published', value: lastPublish ? ago(lastPublish) : 'not yet', href: adminUrl('/collections/news') },
    { ok: imgCount > 1000, label: 'Images on this server', value: imgCount ? imgCount.toLocaleString('en-GB') + ' saved' : 'not saved yet (run scripts/fetch_images.py)', href: '' },
    ...(isAdmin ? [{ ok: !!backup, label: 'Backup', value: backup || 'none recorded yet', href: '' }] : []),
    { ok: (jobs.docs as any[]).length === 0 || true, label: 'Scheduled', value: (jobs.docs as any[]).length ? plural((jobs.docs as any[]).length, 'item') + ' waiting to go live' : 'nothing scheduled', href: '' },
  ]

  /* calendar: this week, with what was published or is scheduled each day */
  const today = new Date()
  const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday); d.setDate(monday.getDate() + i)
    const k = keyOf(d)
    const items = news.filter((n) => keyOf(new Date(n.date)) === k)
    const sched = (jobs.docs as any[]).filter((j) => j.waitUntil && keyOf(new Date(j.waitUntil)) === k)
    let eth = ''
    try { eth = d.toLocaleDateString('en-US-u-ca-ethiopic', { day: 'numeric', timeZone: TZ }) } catch { /* no Ethiopic calendar in this runtime */ }
    return { k, dow: d.toLocaleDateString('en-GB', { weekday: 'short', timeZone: TZ }), day: d.toLocaleDateString('en-GB', { day: 'numeric', timeZone: TZ }), eth, today: k === keyOf(today), items, sched: sched.length }
  })
  const todayItems = week.find((d) => d.today)?.items || []
  const gregDate = today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ })
  const dayNum = today.toLocaleDateString('en-GB', { day: 'numeric', timeZone: TZ })
  const monShort = today.toLocaleDateString('en-GB', { month: 'short', timeZone: TZ })
  let ethDate = ''
  try { ethDate = today.toLocaleDateString('am-ET-u-ca-ethiopic', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ }) } catch { /* fine without */ }
  const monthTitle = today.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: TZ })

  /* activity */
  const nameOf = new Map((users.docs as { name?: string; email?: string }[]).filter((u) => u.name && u.email).map((u) => [u.email, u.name]))
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  const acts: Act[] = (trail.docs as any[]).filter((e) => !/password accepted, authenticator code still required/.test(JSON.stringify(e.changes || ''))).map((e) => ({ id: e.id, text: cap(summarize(e.action === 'security' ? e : { ...e, actor: nameOf.get(e.actor) || e.actor })), at: e.createdAt, ago: ago(e.createdAt), kind: e.action === 'security' || e.action === 'login' || e.action === 'logout' ? (e.action === 'security' ? 'security' : 'signin') : e.action === 'publish' || e.action === 'unpublish' ? 'publish' : 'edit', who: e.actor || 'System' }))
  const securityDay = (trail.docs as any[]).filter((e) => e.action === 'security' && +new Date(e.createdAt) > nowMs() - DAY).length

  /* the headline */
  const hour = (now.getUTCHours() + 3) % 24
  const hello = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const first = String(user?.name || '').split(' ')[0] || ''
  const mood = thisWeek > avgWeek * 1.3 ? 'busy' : thisWeek === 0 ? 'quiet' : 'steady'
  let headline: React.ReactNode = <>The Ministry’s website is having a <em>{mood}</em> week</>
  let sub = `${plural(thisWeek, 'article', 'articles')} published in the last seven days. ${plural(pagesLive.totalDocs, 'page')} and ${plural(newsLive.totalDocs, 'news article', 'news articles')} are live.`
  if (canApprove && waiting.length) { headline = <><em>{plural(waiting.length, 'change')}</em> {waiting.length === 1 ? 'is' : 'are'} waiting for your approval</>; sub = `The oldest has waited ${ago(waiting[waiting.length - 1].updatedAt).replace(' ago', '')}. Open it, preview it, then publish or send it back with a note.` }
  else if (returned.length) { headline = <>A Publisher sent back <em>{plural(returned.length, 'item')}</em></>; sub = returned[0].reviewNote ? `“${String(returned[0].reviewNote).slice(0, 140)}”` : 'Open it to see the note, make the change and submit it again.' }
  else if (role === 'editor' && myDrafts.length) { headline = <>You have <em>{plural(myDrafts.length, 'draft')}</em> in progress</>; sub = 'When a draft is ready, choose “Ready for review” and save. A Publisher is told straight away.' }

  const go = (c: string, id: any) => adminUrl(`/collections/${c}/${id}`)
  const kind = (c: string) => (c === 'news' ? 'News article' : 'Page')
  const latest = news.slice(0, 4).map((n) => ({ id: n.id, title: n.title, date: new Date(n.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: TZ }), cat: n.category || 'News', img: ((u: string) => (u.startsWith('/') ? u : ''))(local(mediaUrl(n.image, n.imageUrl))) }))

  /* publishing row: every item sits in one step; Draft leaves out what is in review or sent back */
  const draftWhere = { and: [{ _status: { equals: 'draft' } }, { or: [{ reviewStatus: { exists: false } }, { reviewStatus: { not_in: ['in_review', 'changes_requested'] } }] }, ...(canApprove ? [] : [{ lastEditor: { equals: user.email } }])] }
  const [draftPages, draftNews] = canEdit
    ? await Promise.all(['pages', 'news'].map((c) => payload.find({ collection: c, draft: true, where: draftWhere, sort: '-updatedAt', overrideAccess: true, depth: 0, limit: 25 })))
    : [{ docs: [], totalDocs: 0 }, { docs: [], totalDocs: 0 }]
  const jobRef = (j: any) => { const r = j?.input?.doc; const id = r && typeof r.value === 'object' ? r.value?.id : r?.value; return r && ['pages', 'news'].includes(r.relationTo) && id != null ? { c: r.relationTo as string, id } : null }
  const schedTitles = new Map<string, string>()
  for (const c of ['pages', 'news']) {
    const ids = (jobs.docs as any[]).map(jobRef).filter((r) => r && r.c === c).map((r) => r!.id)
    if (ids.length) for (const doc of (await payload.find({ collection: c, where: { id: { in: ids } }, draft: true, overrideAccess: true, depth: 0, limit: ids.length, pagination: false })).docs as any[]) schedTitles.set(c + doc.id, doc.title)
  }
  const sentBack = canApprove ? queue.filter((d) => d.reviewStatus === 'changes_requested') : returned
  const pipeRow = (step: string, d: any) => ({ step, key: step + d._c + d.id, c: d._c, id: d.id, title: d.title || 'Untitled', kind: kind(d._c), meta: `${d.lastEditor ? d.lastEditor.replace(/@.*/, '') + ' · ' : ''}${ago(d.updatedAt)}`, href: go(d._c, d.id) })
  const pipeItems = [
    ...[...draftPages.docs.map((d: any) => ({ ...d, _c: 'pages' })), ...draftNews.docs.map((d: any) => ({ ...d, _c: 'news' }))].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)).map((d) => pipeRow('draft', d)),
    ...waiting.map((d) => ({ ...pipeRow('review', d), canAct: canApprove && d.lastEditor !== user.email })),
    ...sentBack.map((d) => pipeRow('back', d)),
    ...(jobs.docs as any[]).map((j) => { const r = jobRef(j); return { step: 'scheduled', key: 'job' + j.id, c: r?.c || '', id: r?.id ?? j.id, title: (r && schedTitles.get(r.c + r.id)) || 'Scheduled change', kind: r ? kind(r.c) : 'Scheduled', meta: (j.input?.type === 'unpublish' ? 'Comes off the site ' : 'Goes live ') + (j.waitUntil ? new Date(j.waitUntil).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: TZ }) : 'soon'), href: r ? go(r.c, r.id) : '' } }),
  ]
  const pipeSteps = [
    { id: 'draft', label: 'Draft', count: (draftPages.totalDocs ?? draftPages.docs.length) + (draftNews.totalDocs ?? draftNews.docs.length), empty: canApprove ? 'No drafts right now.' : 'You have no drafts right now.' },
    { id: 'review', label: 'In review', count: waiting.length, empty: 'Nothing is in review.' },
    { id: 'back', label: 'Sent back', count: sentBack.length, empty: canApprove ? 'Nothing has been sent back.' : 'Nothing has been sent back to you.' },
    { id: 'scheduled', label: 'Scheduled', count: (jobs.docs as any[]).length, empty: 'Nothing is scheduled.' },
    { id: 'live', label: 'Live', count: pagesLive.totalDocs + newsLive.totalDocs, empty: 'Nothing is live yet.' },
  ]
  const liveNote = `${plural(pagesLive.totalDocs, 'page')} and ${plural(newsLive.totalDocs, 'news article', 'news articles')} are live on the site.`
  const pipeStart = canApprove ? 'review' : returned.length ? 'back' : 'draft'

  const commands = [
    ...(canEdit ? [{ label: 'New news article', href: adminUrl('/collections/news/create'), group: 'Create' }, { label: 'New page', href: adminUrl('/collections/pages/create'), group: 'Create' }, { label: 'Upload a file', href: adminUrl('/collections/media/create'), group: 'Create' }] : []),
    { label: 'Pages', href: adminUrl('/collections/pages'), group: 'Go to' }, { label: 'News', href: adminUrl('/collections/news'), group: 'Go to' }, { label: 'Videos', href: adminUrl('/collections/videos'), group: 'Go to' }, { label: 'Media', href: adminUrl('/collections/media'), group: 'Go to' },
    ...(isAdmin ? [{ label: 'Users', href: adminUrl('/collections/users'), group: 'Go to' }, { label: 'Site settings', href: adminUrl('/globals/site-settings'), group: 'Go to' }] : []),
    ...(seesTrail ? [{ label: 'Audit log', href: adminUrl('/collections/audit-log'), group: 'Go to' }] : []),
    ...(seesVisits ? [{ label: 'Visit statistics', href: adminUrl('/collections/page-views'), group: 'Go to' }] : []),
    { label: 'Open the website', href: '/', group: 'Go to' },
  ]

  const kpis = [
    seesVisits && { icon: 'eye', label: 'Visits', value: v30.toLocaleString('en-GB'), note: 'last 30 days', d: delta(v30, vPrev), dp: 'vs the 30 days before', spark: spark(series.slice(-30).map((p) => p.n)), href: adminUrl('/collections/page-views') },
    { icon: 'news', label: 'Articles this month', value: String(thisMonth), note: `${lastMonth} last month`, d: delta(thisMonth, lastMonth), dp: 'vs last month', bars: perMonth, href: adminUrl('/collections/news') },
    role === 'seo' ? { icon: 'search', label: 'Search descriptions', value: `${pct(withDesc, allPages.docs.length)}%`, note: `${withDesc} of ${allPages.docs.length} pages have one`, href: adminUrl('/collections/pages') }
    : role === 'auditor' ? { icon: 'shield', label: 'Security events', value: String(securityDay), note: 'last 24 hours', tone: securityDay ? 'gold' : '', href: adminUrl('/collections/audit-log') }
    : canApprove ? { icon: 'check', label: 'Waiting for approval', value: String(waiting.length), note: waiting.length ? `oldest ${ago(waiting[waiting.length - 1].updatedAt)}` : 'queue is clear', tone: waiting.length ? 'gold' : '', href: waiting[0] ? go(waiting[0]._c, waiting[0].id) : adminUrl('/collections/news') }
      : { icon: 'pen', label: 'Your drafts', value: String(myDrafts.length), note: myDrafts.length ? `last edited ${ago(myDrafts[0]?.updatedAt)}` : 'nothing in progress', href: adminUrl('/collections/news') },
    { icon: 'page', label: 'Live on the site', value: (pagesLive.totalDocs + newsLive.totalDocs).toLocaleString('en-GB'), note: `${pagesLive.totalDocs} pages · ${newsLive.totalDocs} articles`, href: adminUrl('/collections/pages') },
  ].filter(Boolean) as any[]

  /* the cards each person can reorder or hide (Customize) */
  const cards = [
    { key: 'hero', label: 'Greeting and next step' },
    { key: 'calendar', label: 'This week' },
    ...kpis.map((k) => ({ key: 'kpi:' + k.label, label: k.label })),
    ...(canEdit ? [{ key: 'pipeline', label: 'Publishing' }] : []),
    { key: 'chart', label: seesVisits ? 'Visitors chart' : 'Articles chart' },
    ...(canEdit ? [{ key: 'queue', label: canApprove ? 'Needs approval' : 'Your work' }] : []),
    { key: 'latest', label: 'Latest on the website' },
    ...(rings.length ? [{ key: 'health', label: 'Site health' }] : []),
    ...(seesTeam ? [{ key: 'team', label: 'Team' }] : []),
    ...(seesVisits ? [{ key: 'top5', label: 'Most read' }] : []),
    { key: 'status', label: 'Service status' },
    ...(seesTrail ? [{ key: 'activity', label: 'Activity' }] : []),
  ]

  return (
    <div className="mdb">
      <Spotlight />
      {canEdit && <DropUpload mediaHref={adminUrl('/collections/media')} />}
      <div className="mdb-top">
        <div className="mdb-date"><span className="mdb-date__badge" aria-hidden="true"><small>{monShort}</small><b>{dayNum}</b></span><span className="mdb-date__text"><span className="mdb-date__day">{gregDate}</span><span className="mdb-date__sub">{ethDate && <span lang="am" className="mdb-eth">{ethDate}</span>}<LiveClock /></span></span></div>
        <CommandBar commands={commands} />
        <LiveRefresh />
        <LayoutEditor cards={cards} storeKey={'mdb-layout:' + user.id} />
        {canEdit && <a className="mdb-btn mdb-btn--gold" href={adminUrl('/collections/news/create')}><Icon n="plus" />New article</a>}
      </div>

      <section className="mdb-grid">
        {/* hero */}
        <article className="mdb-card mdb-hero" data-card="hero">
          <div className="mdb-hero__body">
            <p className="mdb-hero__hello">{hello}{first ? `, ${first}` : ''}</p>
            <h2>{headline}</h2>
            <p className="mdb-hero__sub">{sub}</p>
            <div className="mdb-hero__actions">
              {canApprove && waiting[0] ? <a className="mdb-btn mdb-btn--gold" href={go(waiting[0]._c, waiting[0].id)}><Icon n="check" />Review the next one</a>
                : returned[0] ? <a className="mdb-btn mdb-btn--gold" href={go(returned[0]._c, returned[0].id)}><Icon n="pen" />Open it</a>
                : canEdit ? <a className="mdb-btn mdb-btn--gold" href={adminUrl('/collections/news/create')}><Icon n="plus" />Write an article</a> : null}
              <a className="mdb-btn mdb-btn--glass" href="/" target="_blank" rel="noreferrer">Open the website <Icon n="out" /></a>
            </div>
          </div>
          {seesTeam && <div className="mdb-hero__team">
            <div className="mdb-stack">
              {team.slice(0, 4).map((t) => <span key={t.id} className={'mdb-av' + (t.recent ? ' is-on' : '')} title={`${t.name} · ${ROLE_LABEL[t.role] || t.role || 'No role'}`}>{initials(t.name)}</span>)}
              {team.length > 4 && <span className="mdb-av mdb-av--more">+{team.length - 4}</span>}
            </div>
            <span className="mdb-online"><i />{onlineToday.length} signed in today</span>
          </div>}
        </article>

        {/* calendar */}
        <article className="mdb-card mdb-cal" data-card="calendar">
          <header className="mdb-head"><h3>{monthTitle}</h3><span className="mdb-chip">This week</span></header>
          <ol className="mdb-week">
            {week.map((d) => (
              <li key={d.k} className={d.today ? 'is-today' : ''}>
                <span className="mdb-week__dow">{d.dow}</span>
                <span className="mdb-week__n">{d.day}</span>
                {d.eth && <span className="mdb-week__eth">{d.eth}</span>}
                <span className="mdb-week__dots">{d.items.slice(0, 3).map((_, i) => <i key={i} />)}{d.sched ? <i className="s" /> : null}</span>
              </li>
            ))}
          </ol>
          <div className="mdb-cal__list">
            <p className="mdb-label">Published today</p>
            {todayItems.length ? todayItems.slice(0, 3).map((n: any) => <a key={n.id} href={go('news', n.id)} className="mdb-cal__item"><i />{n.title}</a>) : <p className="mdb-muted">Nothing yet today.</p>}
            {(jobs.docs as any[]).length > 0 && <p className="mdb-muted">{plural((jobs.docs as any[]).length, 'item')} scheduled to go live.</p>}
          </div>
        </article>

        {/* figures */}
        {kpis.map((k) => (
          <a key={k.label} data-card={'kpi:' + k.label} className={'mdb-card mdb-kpi mdb-kpi--of' + kpis.length + (k.tone ? ' mdb-kpi--' + k.tone : '')} href={k.href}>
            <span className="mdb-kpi__top"><span className="mdb-ico"><Icon n={k.icon} /></span>{k.label}{k.d !== null && k.d !== undefined && <span className={'mdb-delta ' + (k.d >= 0 ? 'up' : 'down')} title={k.dp}>{k.d >= 0 ? '+' : ''}{k.d}%</span>}</span>
            <b className="mdb-kpi__n"><CountUp value={String(k.value)} /></b>
            <span className="mdb-kpi__note">{k.note}</span>
            {k.spark && k.value !== '0' && <svg className="mdb-kpi__spark" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true"><path d={k.spark} /></svg>}
            {k.bars && <span className="mdb-kpi__bars" aria-hidden="true">{k.bars.map((b: number, i: number) => <i key={i} data-v={b} style={{ height: `${Math.max(6, (b / Math.max(1, ...k.bars)) * 100)}%`, ['--i' as string]: i } as React.CSSProperties} className={i === 11 ? 'now' : ''} />)}</span>}
          </a>
        ))}

        {/* publishing row */}
        {canEdit && <PublishRow steps={pipeSteps} items={pipeItems} live={liveNote} start={pipeStart} />}

        {/* visits or publishing chart */}
        <article className="mdb-card mdb-chart" data-card="chart">
          {seesVisits
            ? <RangeChart title="Visitors" points={series} empty="Visits are counted from the moment the new site goes live. No visits recorded yet." />
            : <RangeChart title="Articles published" points={months.map((m, i) => ({ key: m.key, label: m.label, n: perMonth[i] }))} fixed empty="No articles published yet." />}
        </article>

        {/* approvals or my work */}
        {canEdit && <article className="mdb-card mdb-dark mdb-queue" data-card="queue">
          <header className="mdb-head"><h3>{canApprove ? 'Needs approval' : 'Your work'}</h3><span className="mdb-count">{canApprove ? waiting.length : myDrafts.length + returned.length}</span></header>
          <ul>
            {(canApprove ? waiting : [...returned, ...myDrafts]).slice(0, 4).map((d: any) => (
              <li key={d._c + d.id}>
                <a href={go(d._c, d.id)}>
                  <span className="mdb-queue__k">{kind(d._c)}{d.reviewStatus === 'changes_requested' ? ' · sent back' : ''}</span>
                  <span className="mdb-queue__t">{d.title || 'Untitled'}</span>
                  <span className="mdb-queue__m">{d.lastEditor ? d.lastEditor.replace(/@.*/, '') + ' · ' : ''}{ago(d.updatedAt)}</span>
                </a>
                <span className="mdb-queue__go"><Icon n="arrow" /></span>
              </li>
            ))}
          </ul>
          {!(canApprove ? waiting.length : myDrafts.length + returned.length) && <p className="mdb-queue__empty"><Icon n="check" />{canApprove ? 'Nothing is waiting. Everything submitted has been reviewed.' : 'No drafts in progress.'}</p>}
          <a className="mdb-queue__all" href={adminUrl('/collections/news')}>All news <Icon n="arrow" /></a>
        </article>}

        {/* latest articles */}
        <article className="mdb-card mdb-latest" data-card="latest">
          <header className="mdb-head"><h3>Latest on the website</h3><a className="mdb-link" href={adminUrl('/collections/news')}>All articles</a></header>
          <div className="mdb-latest__row">
            {latest.map((n) => (
              <a key={n.id} className="mdb-story" href={go('news', n.id)}>
                <span className="mdb-story__img">{n.img ? <img src={n.img} alt="" loading="lazy" /> : <span className="mdb-story__ph" />}<span className="mdb-story__cat">{n.cat}</span></span>
                <span className="mdb-story__t">{n.title}</span>
                <span className="mdb-story__d">{n.date}</span>
              </a>
            ))}
          </div>
        </article>

        {/* health */}
        {rings.length > 0 && (
          <article className="mdb-card mdb-health" data-card="health">
            <header className="mdb-head"><h3>Site health</h3>{backup && isAdmin && <span className="mdb-chip">Backup {backup}</span>}</header>
            <div className="mdb-rings">
              {rings.map((r) => (
                <a key={r.label} href={r.href} className="mdb-ring">
                  <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" className="bg" /><circle cx="22" cy="22" r="18" className={'fg' + (r.value >= 90 ? ' ok' : r.value >= 50 ? ' mid' : ' low')} strokeDasharray={`${(r.value / 100) * 113.1} 113.1`} /></svg>
                  <b>{r.value}%</b>
                  <span>{r.label}<small>{r.note}</small></span>
                </a>
              ))}
            </div>
          </article>
        )}

        {/* team */}
        {seesTeam && <article className="mdb-card mdb-team" data-card="team">
          <header className="mdb-head"><h3>Team</h3><span className="mdb-chip">{plural(team.length, 'person', 'people')}</span></header>
          <ul>
            {team.slice(0, 6).map((t) => (
              <li key={t.id}>
                <span className={'mdb-av' + (t.recent ? ' is-on' : '')}>{initials(t.name)}</span>
                <span className="mdb-team__n">{t.name}<small>{ROLE_LABEL[t.role] || t.role || 'No role'}</small></span>
                <span className="mdb-team__w">{t.last ? ago(t.last) : 'not signed in yet'}</span>
              </li>
            ))}
          </ul>
          {isAdmin && <a className="mdb-link" href={adminUrl('/collections/users')}>Manage people</a>}
        </article>}

        {/* most read */}
        {seesVisits && (
          <article className="mdb-card mdb-top5" data-card="top5">
            <header className="mdb-head"><h3>Most read</h3><span className="mdb-chip">30 days</span></header>
            {topPaths.length ? (
              <ol>{topPaths.map(([p, n]) => <li key={p}><span className="mdb-top5__t">{titles.get(p) || decodeURIComponent(p)}</span><span className="mdb-top5__bar"><i style={{ width: `${(n / maxTop) * 100}%` }} /></span><b>{n}</b></li>)}</ol>
            ) : (
              <div className="mdb-top5__empty">
                <ol aria-hidden="true">{[92, 74, 58, 41, 27].map((w) => <li key={w}><span className="mdb-top5__ghost" /><span className="mdb-top5__bar"><i style={{ width: `${w}%` }} /></span></li>)}</ol>
                <p className="mdb-muted">The most-read pages appear here once visitors arrive.</p>
              </div>
            )}
          </article>
        )}

        {/* service status */}
        <article className="mdb-card mdb-status" data-card="status">
          <header className="mdb-head"><h3>Service status</h3><span className={'mdb-pulse' + (maintenance ? ' warn' : '')}><i />{maintenance ? 'Maintenance' : 'All systems normal'}</span></header>
          <ul>
            {status.map((r) => {
              const body = <><span className={'mdb-status__dot' + (r.ok ? '' : ' warn')} /><span className="mdb-status__l">{r.label}</span><span className="mdb-status__v">{r.value}</span></>
              return <li key={r.label}>{r.href ? <a href={r.href}>{body}</a> : <span>{body}</span>}</li>
            })}
          </ul>
        </article>

        {/* activity */}
        {seesTrail && (
          <article className="mdb-card mdb-activity" data-card="activity">
            <ActivityTabs items={acts} href={adminUrl('/collections/audit-log')} security={securityDay} />
          </article>
        )}
      </section>
    </div>
  )
}
