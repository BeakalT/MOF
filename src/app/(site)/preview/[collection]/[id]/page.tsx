import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { passedTwoFactor } from '@/lib/twoFactor'
import { newsOut, pageOut } from '@/lib/site-content'
import { DesignPage } from '@/site/DesignPage'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Preview', robots: { index: false, follow: false } }

/** The latest saved draft, exactly as visitors will see it. Only signed-in staff who have passed two-factor can open it. */
export default async function Preview({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const { collection, id } = await params
  if (collection !== 'pages' && collection !== 'news') notFound()
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || !['admin', 'publisher', 'editor', 'seo', 'auditor'].includes((user as any).role)) notFound()
  if (!passedTwoFactor(payload, user)) notFound() // a password alone must not show drafts
  const doc: any = await payload.findByID({ collection, id, draft: true, depth: 1, overrideAccess: true }).catch(() => null)
  if (!doc?.path) notFound()
  const shaped = collection === 'pages' ? pageOut(doc) : newsOut(doc).page
  return (
    <>
      <div role="status" style={{ position: 'sticky', top: 0, zIndex: 100, background: '#c9a55c', color: '#0b1a35', font: '600 14px/1.4 Manrope, system-ui, sans-serif', padding: '10px 20px', textAlign: 'center' }}>
        Preview of the latest draft. Visitors cannot see this {doc._status === 'published' ? 'version until the changes are published' : 'page until it is published'}.
      </div>
      <DesignPage path={doc.path} title={doc.title} draft={shaped} previewPath />
    </>
  )
}
