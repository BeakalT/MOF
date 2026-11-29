import { notFound, permanentRedirect, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { DesignPage } from '@/site/DesignPage'
import { findPage, findRedirect, knownPath } from '@/lib/site-content'

type Props = { params: Promise<{ slug: string[] }> }
const toPath = (s: string[]) => '/' + s.map(decodeURIComponent).join('/') + '/'
const CUSTOM: Record<string, string> = { '/contact/': 'Contact Us', '/sitemap/': 'Site Map', '/reform/': 'Homegrown Economic Reform', '/reform/agenda/': 'The March 2020 Reform Agenda' }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = toPath((await params).slug)
  const page = await findPage(path)
  const title = page?.title || CUSTOM[path]
  return title ? { title, alternates: { canonical: path } } : { title: 'Page not found', robots: { index: false } }
}

export default async function Page({ params }: Props) {
  const path = toPath((await params).slug)
  if (!CUSTOM[path] && !(await knownPath(path))) {
    // an old address an editor (or scripts/import-documents.ts) pointed somewhere else
    const moved = await findRedirect(path)
    if (moved) (moved.permanent ? permanentRedirect : redirect)(moved.to)
    notFound()
  }
  const page = await findPage(path)
  return <DesignPage path={path} title={page?.title || CUSTOM[path]} />
}
