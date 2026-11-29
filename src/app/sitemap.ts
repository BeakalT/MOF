import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site-url'
import { getSiteIndex } from '@/lib/site-content'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const index = await getSiteIndex()
  const paths = ['/', '/reform/', '/reform/agenda/', '/contact/', ...index.pages.map((p) => p.path), ...index.articles.map((a) => a.path)]
  return [...new Set(paths)].map((p) => ({ url: SITE_URL + p, changeFrequency: p.startsWith('/blog/') ? ('monthly' as const) : ('weekly' as const), priority: p === '/' ? 1 : 0.6 }))
}
