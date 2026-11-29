/**
 * Checks the publishing rules on the Ministry's content: roles, two-step approval, trash, preview data.
 *   npx payload run scripts/test-workflow.ts      (local test database only)
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'

if (process.env.NODE_ENV === 'production' || !/^file:/.test(process.env.DATABASE_URL || '')) { console.error('Runs against the local SQLite test database only.'); process.exit(1) }
const payload = await getPayload({ config })
const results: [string, boolean][] = []
const check = (name: string, ok: boolean, detail = '') => { results.push([name, ok]); console.log(ok ? 'PASS' : 'FAIL', name, detail) }
const expectFail = async (name: string, fn: () => Promise<unknown>) => { try { await fn(); check(name, false, 'was allowed') } catch (e: any) { check(name, true, `(refused: ${String(e.message).slice(0, 80)})`) } }
const expectOk = async (name: string, fn: () => Promise<unknown>) => { try { await fn(); check(name, true) } catch (e: any) { check(name, false, String(e.message).slice(0, 160)) } }

const mk = async (key: string) => {
  const email = `${key}@mof-test.local`
  const ex = await payload.find({ collection: 'users', where: { email: { equals: email } }, overrideAccess: true })
  if (ex.docs[0]) return ex.docs[0] as any
  return (await payload.create({ collection: 'users', overrideAccess: true, data: { email, password: 'Test-' + Math.random().toString(36).slice(2) + 'Aa1!x', name: key, role: key.replace(/\d+$/, '') } as any, context: { seeding: true } })) as any
}
const U: any = {}
for (const r of ['admin', 'publisher', 'publisher2', 'editor', 'seo', 'auditor']) U[r] = await mk(r)
const as = (u: any) => ({ user: { ...u, collection: 'users', _strategy: 'totp' }, overrideAccess: false as const })
const tag = Date.now()

// news: editor writes, a different publisher approves
const story = { title: 'Workflow test story ' + tag, date: new Date().toISOString(), category: 'News' }
let nid: any
await expectFail('editor cannot publish a story directly', () => payload.create({ collection: 'news', data: { ...story, _status: 'published' } as any, ...as(U.editor) }))
await expectOk('editor saves a draft story', async () => { nid = (await payload.create({ collection: 'news', data: story as any, draft: true, ...as(U.editor) })).id })
const d0: any = await payload.findByID({ collection: 'news', id: nid, draft: true, overrideAccess: true })
check('the web address is filled in from the title', d0.path === `/blog/workflow-test-story-${tag}/`, d0.path)
await expectOk('editor submits it for review', () => payload.update({ collection: 'news', id: nid, data: { reviewStatus: 'in_review' } as any, draft: true, ...as(U.editor) }))
await expectFail('auditor cannot edit content', () => payload.update({ collection: 'news', id: nid, data: { title: 'x' } as any, draft: true, ...as(U.auditor) }))
await payload.update({ collection: 'news', id: nid, data: { title: 'Changed by SEO' } as any, draft: true, ...as(U.seo), context: { draftSave: true } }).catch(() => null)
const afterSeo: any = await payload.findByID({ collection: 'news', id: nid, draft: true, overrideAccess: true })
check('SEO manager cannot change the story text', afterSeo.title === story.title, afterSeo.title)
await expectOk('SEO manager can set the search description', () => payload.update({ collection: 'news', id: nid, data: { seo: { description: 'A description for search results that is long enough to be useful to readers.' } } as any, draft: true, ...as(U.seo) }))
await expectOk('a publisher approves and publishes it', () => payload.update({ collection: 'news', id: nid, data: { _status: 'published' } as any, ...as(U.publisher) }))
const live: any = await payload.findByID({ collection: 'news', id: nid, draft: false, overrideAccess: true })
check('the story is live after approval', live._status === 'published')

// pages: a publisher cannot approve their own change
const page = (await payload.find({ collection: 'pages', where: { path: { equals: '/ministry-en/vision/' } }, limit: 1, overrideAccess: true })).docs[0] as any
await expectOk('publisher saves a draft change to a live page', () => payload.update({ collection: 'pages', id: page.id, data: { title: 'Vision (draft ' + tag + ')' } as any, draft: true, ...as(U.publisher), context: { draftSave: true } }))
const still: any = await payload.findByID({ collection: 'pages', id: page.id, draft: false, overrideAccess: true })
check('the live page is unchanged while the draft waits', still.title === page.title, still.title)
await expectFail('the same publisher cannot publish their own change', () => payload.update({ collection: 'pages', id: page.id, data: { _status: 'published' } as any, ...as(U.publisher) }))
await expectOk('a second publisher can', () => payload.update({ collection: 'pages', id: page.id, data: { _status: 'published' } as any, ...as(U.publisher2) }))
await expectOk('restore the original title (Super Admin)', () => payload.update({ collection: 'pages', id: page.id, data: { title: page.title, _status: 'published' } as any, ...as(U.admin) }))

// addresses and trash
await expectFail('a page address must start and end with /', () => payload.create({ collection: 'pages', data: { title: 'Bad', path: '/no-slash' } as any, draft: true, ...as(U.editor) }))
await expectFail('reserved addresses are refused', () => payload.create({ collection: 'pages', data: { title: 'Bad', path: '/admin/x/' } as any, draft: true, ...as(U.editor) }))
await expectFail('a news address must start and end with / (draft)', () => payload.create({ collection: 'news', data: { title: 'Bad news address', path: '/blog/no-slash' } as any, draft: true, ...as(U.editor) }))
await expectFail('reserved addresses are refused for news', () => payload.create({ collection: 'news', data: { title: 'Bad news address', path: '/api/x/' } as any, draft: true, ...as(U.editor) }))
await expectFail('editor cannot move a story to the trash', () => payload.update({ collection: 'news', id: nid, data: { deletedAt: new Date().toISOString() } as any, trash: true, ...as(U.editor) }))
await expectFail('publisher cannot delete permanently', () => payload.delete({ collection: 'news', id: nid, ...as(U.publisher) }))
await expectOk('publisher moves the story to the trash', () => payload.update({ collection: 'news', id: nid, data: { deletedAt: new Date().toISOString() } as any, trash: true, ...as(U.publisher) }))
await payload.delete({ collection: 'news', id: nid, trash: true, overrideAccess: true, context: { seeding: true } })

const failed = results.filter((r) => !r[1])
console.log(`\n${results.length - failed.length} of ${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
