import { createHash } from 'crypto'
import { getSiteIndex } from '@/lib/site-content'

/** The site-wide index (page titles, news list, document list) for search and the home page. Cached by browsers until it changes. */
export async function GET(req: Request) {
  const body = JSON.stringify(await getSiteIndex())
  const etag = '"' + createHash('sha1').update(body).digest('base64url').slice(0, 20) + '"'
  const headers = { 'Content-Type': 'application/json; charset=utf-8', ETag: etag, 'Cache-Control': 'public, max-age=60, stale-while-revalidate=600' }
  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers })
  return new Response(body, { headers })
}
