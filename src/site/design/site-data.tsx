'use client'
/** Content handed from the server (Payload) to the ported design components, in the shape the design expects. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type IndexPage = { title: string; path: string; group: string }
export type IndexArticle = { title: string; path: string; group: string; date: string; image: string; dateISO?: string }
export type Doc = { title: string; url: string; format: string; [k: string]: any }
export type SiteIndex = { navigation: any[]; pages: IndexPage[]; articles: IndexArticle[]; documents: Doc[] }
export type ProgrammeSection = { id: string; label: string; blocks: { kind: string; text: string; rows?: string[][] }[]; contact: { address?: string; pobox?: string; phones?: string[]; emails?: string[]; email?: string } | null; items: { title: string; date: string; path: string; url: string }[] }
export type Programme = { root: string; name: string; short: string; sections: ProgrammeSection[]; more: { title: string; path: string }[] }
export type SiteContent = { navigation: any[]; pages: any[]; articles: IndexArticle[]; documents: Doc[]; videos: { id: string; title: string }[]; empty?: string[]; programme?: Programme }
export type HomeMedia = { verifiedAt: string; message: any; albums: any[]; videos: { id: string; title: string; [k: string]: any }[]; videoSource: string }

const IndexCtx = createContext<SiteIndex | null>(null)
const ContentCtx = createContext<SiteContent | null>(null)
const MediaCtx = createContext<HomeMedia | null>(null)

/** The first render gets only what the current page needs; the full index (search, home page lists) loads right after. */
export function SiteDataProvider({ index, media, children }: { index: SiteIndex & { partial?: boolean }; media: HomeMedia; children: ReactNode }) {
  const [value, setValue] = useState(index)
  useEffect(() => {
    if (!index.partial) return
    let live = true
    fetch('/site-data/index', { credentials: 'omit' }).then((r) => (r.ok ? r.json() : null)).then((full) => { if (live && full) setValue(full) }).catch(() => {})
    return () => { live = false }
  }, [index.partial])
  return <IndexCtx.Provider value={value}><MediaCtx.Provider value={media}>{children}</MediaCtx.Provider></IndexCtx.Provider>
}
export function PageContentProvider({ content, children }: { content: SiteContent; children: ReactNode }) {
  return <ContentCtx.Provider value={content}>{children}</ContentCtx.Provider>
}
const need = <T,>(v: T | null, what: string): T => { if (!v) throw new Error(what + ' is missing'); return v }
export const useSiteIndex = () => need(useContext(IndexCtx), 'Site index')
export const useSiteContent = () => need(useContext(ContentCtx), 'Page content')
export const useHomeMedia = () => need(useContext(MediaCtx), 'Home media')
