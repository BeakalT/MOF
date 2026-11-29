/**
 * Media downloads (src/collections/Media.ts, src/lib/publicMedia.ts): a visitor may download a file only when content
 * the public site shows uses it. Real requests go through Payload's own file route (handleEndpoints), against the
 * local SQLite database. Content follows the real workflow: an editor drafts, a different Publisher publishes.
 *
 *   1. A file on a published page or news story downloads with no session, and so do the resized images of a photo.
 *   2. A file used only by a draft is refused with no session (403 or 404).
 *   3. Staff who have passed the authenticator can still open the draft-only file; a password-only session cannot.
 *   4. After a published page is edited and a new file is added but not published, the old file still downloads
 *      and the new one does not. Once the edit is published, the new file downloads too.
 */
import sharp from 'sharp'
import { PDFDocument } from 'pdf-lib'
import { getPayload, handleEndpoints } from 'payload'
import config from '../src/payload.config'
import { Media } from '../src/collections/Media'

if (process.env.NODE_ENV === 'production' || !/^file:/.test(process.env.DATABASE_URL || '')) { console.error('Runs against the local SQLite test database only.'); process.exit(1) }

const payload = await getPayload({ config })
let pass = 0, fail = 0
const check = (name: string, ok: boolean, detail = '') => { ok ? pass++ : fail++; console.log(ok ? 'PASS' : 'FAIL', name, detail) }
const refused = (s: number) => s === 403 || s === 404

/** A download through Payload's file route, as a browser makes it. */
const download = async (filename: string, headers: Record<string, string> = {}) => {
  const level = payload.logger.level
  // The authenticator plugin reads Next's request cookies, which a script does not have; Payload logs that and moves on.
  payload.logger.level = 'fatal'
  try {
    const res = await handleEndpoints({ config, request: new Request(`http://localhost/api/media/file/${encodeURIComponent(filename)}`, { headers }) })
    await res.body?.cancel().catch(() => {})
    return res.status
  } finally { payload.logger.level = level }
}

const RUN = Date.now().toString(36)
const pdf = async (label: string) => { const d = await PDFDocument.create(); d.addPage([200, 200]); d.setTitle(label); return Buffer.from(await d.save()) }
const png = await sharp({ create: { width: 1300, height: 700, channels: 3, background: '#0b1a35' } }).png().toBuffer()
const upload = async (name: string, data: Buffer, mimetype: string) =>
  (await payload.create({ collection: 'media', overrideAccess: true, context: { seeding: true }, data: { alt: name }, file: { data, mimetype, name, size: data.length } })) as any

const mk = async (role: string) => {
  const email = `${role}@mof-test.local`
  const ex = await payload.find({ collection: 'users', where: { email: { equals: email } }, overrideAccess: true })
  if (ex.docs[0]) return ex.docs[0] as any
  return (await payload.create({ collection: 'users', overrideAccess: true, data: { email, password: 'Test-' + Math.random().toString(36).slice(2) + 'Aa1!', name: role, role } as any, context: { seeding: true } })) as any
}
/** A signed-in staff member who has passed the authenticator (this is how the plugin marks such a session). */
const as = (u: any) => ({ user: { ...u, collection: 'users', _strategy: 'totp' }, overrideAccess: false as const })
const editor = await mk('editor'), publisher = await mk('publisher')

const made: { collection: 'pages' | 'news' | 'media' | 'users'; id: number | string }[] = []
try {
  const fileA = await upload(`published-${RUN}.pdf`, await pdf('A'), 'application/pdf')
  const photoB = await upload(`published-photo-${RUN}.png`, png, 'image/png')
  const fileC = await upload(`draft-only-${RUN}.pdf`, await pdf('C'), 'application/pdf')
  const fileD = await upload(`added-later-${RUN}.pdf`, await pdf('D'), 'application/pdf')
  const photoE = await upload(`news-photo-${RUN}.png`, png, 'image/png')
  for (const m of [fileA, photoB, fileC, fileD, photoE]) made.push({ collection: 'media', id: m.id })

  // a page with a document and a photo: drafted by the editor, published by the Publisher
  const page: any = await payload.create({ collection: 'pages', draft: true, context: { draftSave: true }, data: { title: `Media access test ${RUN}`, path: `/media-test-${RUN}/`, documents: [{ title: 'Published file', file: fileA.id }], images: [{ image: photoB.id }] } as any, ...as(editor) })
  made.push({ collection: 'pages', id: page.id })
  await payload.update({ collection: 'pages', id: page.id, data: { _status: 'published' } as any, ...as(publisher) })
  // a news story with a lead photo, the same way
  const story: any = await payload.create({ collection: 'news', draft: true, context: { draftSave: true }, data: { title: `Media access test story ${RUN}`, image: photoE.id } as any, ...as(editor) })
  made.push({ collection: 'news', id: story.id })
  await payload.update({ collection: 'news', id: story.id, data: { _status: 'published' } as any, ...as(publisher) })
  // a page that only exists as a draft
  const draft: any = await payload.create({ collection: 'pages', draft: true, context: { draftSave: true }, data: { title: `Media access draft ${RUN}`, path: `/media-test-draft-${RUN}/`, documents: [{ title: 'Draft-only file', file: fileC.id }] } as any, ...as(editor) })
  made.push({ collection: 'pages', id: draft.id })

  // 1. published files download with no session, including resized images
  let s = await download(fileA.filename); check('1. document on a published page downloads with no session', s === 200, `status ${s}`)
  s = await download(photoB.filename); check('1. photo on a published page downloads with no session', s === 200, `status ${s}`)
  for (const size of ['card', 'share']) {
    const name = photoB.sizes?.[size]?.filename
    s = name ? await download(name) : 0
    check(`1. resized image (${size}) of that photo downloads with no session`, s === 200, `${name} → status ${s}`)
  }
  s = await download(photoE.filename); check('1. lead photo of a published news story downloads with no session', s === 200, `status ${s}`)
  s = await download(photoE.sizes?.card?.filename); check('1. resized image of the news photo downloads with no session', s === 200, `status ${s}`)

  // 2. a file used only by a draft is refused with no session
  s = await download(fileC.filename); check('2. file attached only to a draft is refused with no session', refused(s), `status ${s}`)
  s = await download(`no-such-file-${RUN}.pdf`); check('2. a file name that does not exist is refused', refused(s), `status ${s}`)

  // 3. staff who passed the authenticator can still open it; a password-only session cannot
  const rule = await Media.access!.read!({ req: { payload, user: { ...publisher, collection: 'users', _strategy: 'totp' } }, isReadingStaticFile: true, data: { filename: fileC.filename } } as any)
  check('3. staff who passed the authenticator may download the draft-only file', rule === true, `read check returned ${JSON.stringify(rule).slice(0, 60)}`)
  const inAdmin = await payload.find({ collection: 'media', where: { id: { equals: fileC.id } }, ...as(publisher) })
  check('3. staff who passed the authenticator can open it in the media library', inAdmin.docs.length === 1)
  const password = 'Media-' + Math.random().toString(36).slice(2) + 'Aa1!'
  const halfway: any = await payload.create({ collection: 'users', overrideAccess: true, context: { seeding: true }, data: { email: `media-test-${RUN}@mof-test.local`, password, name: 'Media test', role: 'editor' } as any })
  made.push({ collection: 'users', id: halfway.id })
  const { token } = await payload.login({ collection: 'users', data: { email: halfway.email, password } })
  s = await download(fileC.filename, { Authorization: `JWT ${token}` }); check('3. a password-only session (authenticator not passed) is refused the draft-only file', refused(s), `status ${s}`)
  s = await download(fileA.filename, { Authorization: `JWT ${token}` }); check('3. that session still gets the published file', s === 200, `status ${s}`)

  // 4. edit the live page: keep the old file, add a new one, save as draft only
  await payload.update({ collection: 'pages', id: page.id, draft: true, context: { draftSave: true }, data: { documents: [{ title: 'Published file', file: fileA.id }, { title: 'New file', file: fileD.id }] } as any, ...as(editor) })
  const liveNow: any = await payload.findByID({ collection: 'pages', id: page.id, draft: false, overrideAccess: true, depth: 0 })
  check('4. the live page still has only the published file', liveNow._status === 'published' && liveNow.documents.length === 1, `status ${liveNow._status}, ${liveNow.documents.length} document(s)`)
  s = await download(fileA.filename); check('4. after an unpublished edit, the published file still downloads', s === 200, `status ${s}`)
  s = await download(fileD.filename); check('4. the file added only in the unpublished edit is refused', refused(s), `status ${s}`)
  await payload.update({ collection: 'pages', id: page.id, data: { _status: 'published' } as any, ...as(publisher) })
  s = await download(fileD.filename); check('4. once the edit is published, the new file downloads', s === 200, `status ${s}`)

  // listing the library stays staff-only
  let listed = 'allowed'
  try { await payload.find({ collection: 'media', overrideAccess: false }) } catch { listed = 'blocked' }
  check('listing the media library is still refused to visitors', listed === 'blocked', listed)
} catch (e: any) {
  check('test run', false, String(e?.message || e).slice(0, 200))
} finally {
  // clean up: content first (files cannot be deleted while in use), then the files and the test account
  for (const m of [...made].sort((a, b) => (a.collection === 'media' || a.collection === 'users' ? 1 : 0) - (b.collection === 'media' || b.collection === 'users' ? 1 : 0))) {
    await payload.delete({ collection: m.collection, id: m.id, overrideAccess: true, context: { seeding: true } }).catch(() => {})
  }
}
console.log(`\n${pass}/${pass + fail} checks passed`)
process.exit(fail ? 1 : 0)
