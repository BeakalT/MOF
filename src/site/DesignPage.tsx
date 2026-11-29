import { RouteMetaProvider } from './design/route-meta'
import { PageContentProvider } from './design/site-data'
import SitePage from './design/SitePage'
import ReformStory from './design/ReformStory'
import ReformAgenda from './design/ReformAgenda'
import { getPageContent } from '@/lib/site-content'

/** Picks the design template for a path and hands it that page's content. */
export async function DesignPage({ path, title, draft, previewPath }: { path: string; title?: string; draft?: any; previewPath?: boolean }) {
  if (path === '/reform/') return <RouteMetaProvider title={title}><ReformStory /></RouteMetaProvider>
  if (path === '/reform/agenda/') return <RouteMetaProvider title={title}><ReformAgenda /></RouteMetaProvider>
  const content = await getPageContent(path, draft)
  return (
    <RouteMetaProvider title={title} path={previewPath ? path : undefined}>
      <PageContentProvider content={content}>
        <SitePage />
      </PageContentProvider>
    </RouteMetaProvider>
  )
}
