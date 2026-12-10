'use client'
/**
 * Page families for the public inner pages. Each family has its own body:
 * Ledger (document libraries), BudgetPanel (Budget library), ReadingBlocks (directorates, articles, programme text),
 * ProgrammeBody (programme covers), PortraitHeader and ArchivedBiography (leadership), PhotoAlbums and the
 * photo viewer (gallery, article photos), VideoCard (video library). Styles: families.css (prefix pf-).
 * Wording always comes from the CMS; these components only arrange it.
 */
/* eslint-disable @next/next/no-img-element -- photos and portraits come from the CMS at their own sizes, as everywhere else in the ported design */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RouterLink } from './vue-compat'
import { CountUp } from './Motion'
import { nbLines, nbPct, nbPerDay, nbShare } from './budget-figures'
import type { Programme } from './site-data'
import './families.css'

export type Doc = { title: string; url: string; format: string }
export type Block = { kind: string; text: string; rows?: string[][] }

const SIZE = /\s*\(?(\d+(?:\.\d+)?\s?(?:KB|MB))\)?\s*$/i
/** Display title for a file: no size, extension or trailing record number such as "(103287282.1)". The file and its link stay as they are. */
export function cleanDocTitle(doc: Doc): string {
  let text = /^download/i.test(doc.title) ? decodeURIComponent(doc.url.split('/').pop() || '') : doc.title
  text = text.replace(SIZE, '').replace(/\.(pdf|xlsx?|docx?|pptx?|zip)$/i, '').replace(/\s*\(\d{5,}(?:\.\d+)?\)\s*$/, '').replace(/^[\s\-–—•·.]+/, '').trim()
  if (/_/.test(text) || !/\s/.test(text)) text = text.replace(/[_-]+/g, ' ')
  text = text.replace(/\s+/g, ' ').trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}
/** The year already written in a file's title (first one found), used to group a library. */
export const docYear = (doc: Doc) => (cleanDocTitle(doc).match(/(?:^|\D)(19[89]\d|20[0-4]\d)(?!\d)/) || [])[1] || ''

/* ---------- Ledger: a document library grouped by year ---------- */
export function Ledger({ docs, label = 'Documents' }: { docs: Doc[]; label?: string }) {
  const [query, setQuery] = useState('')
  const [format, setFormat] = useState('All')
  const formats = useMemo(() => ['All', ...new Set(docs.map((d) => d.format))], [docs])
  const shown = useMemo(() => docs.filter((d) => (format === 'All' || d.format === format) && cleanDocTitle(d).toLowerCase().includes(query.trim().toLowerCase())), [docs, format, query])
  const groups = useMemo(() => {
    const by = new Map<string, Doc[]>()
    for (const d of shown) { const y = docYear(d); by.set(y, [...(by.get(y) || []), d]) }
    return [...by.entries()].sort(([a], [b]) => (a && b ? Number(b) - Number(a) : a ? -1 : 1))
  }, [shown])
  if (!docs.length) return null
  return (
    <section className="pf-ledger" id="documents" aria-label={label}>
      <div className="pf-ledger-tools">
        <label className="pf-search">
          <span className="mx-sr">Search documents</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <input type="search" value={query} placeholder="Search documents by title" onChange={(e) => setQuery(e.target.value)} />
        </label>
        {formats.length > 2 ? (
          <div role="group" aria-label="File type" className="pf-chips">
            {formats.map((f) => <button key={f} type="button" aria-pressed={format === f} className={format === f ? 'on' : ''} onClick={() => setFormat(f)}>{f}</button>)}
          </div>
        ) : null}
      </div>
      <p role="status" className="pf-ledger-count">{shown.length === docs.length ? `${docs.length} ${docs.length === 1 ? 'document' : 'documents'}` : `${shown.length} of ${docs.length} documents`}</p>
      <div key={format} className="pf-ledger-list">
        {groups.map(([year, list]) => (
          <section key={year || 'other'} className="pf-year" aria-label={year || 'Other documents'}>
            <h3 className="pf-year-h"><span>{year || 'Other documents'}</span><small>{list.length} {list.length === 1 ? 'file' : 'files'}</small></h3>
            <ul>
              {list.map((d) => (
                <li key={d.url}>
                  <a className="doc pf-doc" href={d.url} target="_blank" rel="noopener noreferrer">
                    <span className={'pf-ft' + (d.format === 'PDF' ? '' : ' alt')}>{d.format}</span>
                    <span className="pf-doc-t">{cleanDocTitle(d)}</span>
                    <span className="pf-doc-y">{docYear(d)}</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="ico pf-doc-i"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></svg>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!shown.length ? <p role="status" className="pf-empty">No documents match your search.</p> : null}
      </div>
    </section>
  )
}

/* ---------- Budget library: the homepage budget panel, same figures ---------- */
export function BudgetPanel() {
  return (
    <section className="pf-budget" aria-labelledby="pf-budget-h">
      <div className="pf-budget-total">
        <p className="pf-budget-k" id="pf-budget-h">Approved federal budget · 2019 E.C.</p>
        <p role="img" aria-label="ETB 2.34 trillion" className="pf-budget-fig">
          <span aria-hidden="true" className="c">ETB</span>
          <CountUp aria-hidden="true" className="n" text="2.34" ms={1400} />
          <span aria-hidden="true" className="u">trillion</span>
        </p>
        <span aria-hidden="true" className="pf-budget-rule" />
        <p className="pf-budget-s">About ETB {nbPerDay} billion a day.</p>
      </div>
      <div className="pf-budget-split">
        <p className="pf-budget-k">Spending priorities <span>Share of total</span></p>
        <div className="pf-budget-bar" aria-hidden="true">
          {nbLines.map((l) => <span key={l.key} className={'pf-seg pf-' + l.tone} style={{ flexGrow: nbShare(l) }}>{nbShare(l) >= 10 ? nbPct(l) : ''}</span>)}
        </div>
        <ul className="pf-budget-key">
          {nbLines.map((l) => <li key={l.key}><i aria-hidden="true" className={'pf-' + l.tone} /><span>{l.row}</span><b>{nbPct(l)}</b></li>)}
        </ul>
        <p className="pf-budget-src">Source: 2019 E.C. Federal Government Budget Proclamation, Article 2. In force from 8 July 2026. Shares are rounded.</p>
      </div>
    </section>
  )
}

/* ---------- Reading column: headings, paragraphs, lists, tables and notice bands ---------- */
const letters = (t: string) => t.replace(/[^A-Za-z]/g, '')
/** An all-capital legal notice (e.g. the Eurobond disclaimer) is set as a notice band, word for word. */
export const isNotice = (t: string) => { const l = letters(t); return l.length >= 60 && l.replace(/[^A-Z]/g, '').length / l.length >= 0.85 }
const isCapsHeading = (t: string) => /[A-Z]{3}/.test(t) && t === t.toUpperCase()

/** Dateline at the start of a press opener: "ADDIS ABABA – …" */
const PLACE = /^([A-Z][A-Z\s.'’-]{1,48}?)\s*[–—-]\s+/

export function ReadingBlocks({ blocks, lede = false, place = false }: { blocks: Block[]; lede?: boolean; place?: boolean }) {
  // consecutive list items become one list; consecutive notice paragraphs one band
  const runs: { kind: string; items: Block[] }[] = []
  for (const b of blocks) {
    const kind = b.kind === 'list' ? 'list' : b.kind === 'paragraph' && isNotice(b.text) ? 'notice' : b.kind
    const last = runs[runs.length - 1]
    if (last && last.kind === kind && (kind === 'list' || kind === 'notice')) last.items.push(b)
    else runs.push({ kind, items: [b] })
  }
  let firstParagraph = lede
  return (
    <>
      {runs.map((r, i) => {
        if (r.kind === 'list') return <ul key={i} className="pf-list">{r.items.map((b, j) => <li key={j}>{b.text}</li>)}</ul>
        if (r.kind === 'notice') return <aside key={i} className="pf-notice" aria-label="Notice">{r.items.map((b, j) => <p key={j}>{b.text}</p>)}</aside>
        if (r.kind === 'heading') return <h2 key={i} className={isCapsHeading(r.items[0].text) ? 'caps' : undefined}>{r.items[0].text}</h2>
        if (r.kind === 'table') return (
          <div key={i} className="pf-table" tabIndex={0} role="region" aria-label="Table"><table><tbody>{(r.items[0].rows || []).map((row, ri) => <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>)}</tbody></table></div>
        )
        const text = r.items[0].text
        const isLede = firstParagraph && text.length > 60 && text.length <= 720
        const m = place && firstParagraph ? text.match(PLACE) : null
        firstParagraph = false
        if (m) {
          const rest = text.slice(m[0].length)
          return (
            <p key={i} className={isLede ? 'pf-lede pf-lede-place' : 'pf-lede-place'}>
              <span className="pf-place">{m[1].trim()}</span>
              <span className="pf-place-rule" aria-hidden="true" />
              {rest}
            </p>
          )
        }
        return <p key={i} className={isLede ? 'pf-lede' : undefined}>{text}</p>
      })}
    </>
  )
}

/* ---------- Programme cover: sections on one page, documents at the foot ---------- */
type ContactInfo = { address?: string; pobox?: string; phones?: string[]; emails?: string[]; email?: string } | null
function ContactList({ contact }: { contact: ContactInfo }) {
  if (!contact) return null
  const emails = contact.emails?.length ? contact.emails : contact.email ? [contact.email] : []
  return (
    <dl className="pf-contact">
      {contact.address ? <div><dt>Visit</dt><dd>{contact.address}</dd></div> : null}
      {contact.pobox ? <div><dt>P.O. Box</dt><dd>{contact.pobox}</dd></div> : null}
      {contact.phones?.length ? <div><dt>Call</dt><dd>{contact.phones.map((p) => <a key={p} href={'tel:' + p.replace(/[^+\d]/g, '')}>{p}</a>)}</dd></div> : null}
      {emails.length ? <div><dt>Write</dt><dd>{emails.map((m) => <a key={m} href={'mailto:' + m}>{m}</a>)}</dd></div> : null}
    </dl>
  )
}

export function StoryList({ items }: { items: { title: string; date: string; path: string; url: string }[] }) {
  return (
    <ul className="pf-stories">
      {items.map((it) => {
        const inner = <><small>{it.date}</small><b>{it.title}</b><span className="pf-go">Read the story <svg className="ico sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></span></>
        return <li key={it.path || it.url || it.title}>{it.path ? <RouterLink to={it.path}>{inner}</RouterLink> : <a href={it.url} target="_blank" rel="noopener noreferrer">{inner}</a>}</li>
      })}
    </ul>
  )
}

export function ProgrammeBody({ programme, intro, docs, current }: { programme: Programme; intro: Block[]; docs: Doc[]; current: string }) {
  const onRoot = current === programme.root
  const sections = programme.sections.filter((s) => (s.id === 'about' ? onRoot && (intro.length || s.blocks.length) : s.id === 'documents' ? docs.length : s.blocks.length || s.items.length || s.contact))
  const nav = onRoot ? sections : []
  return (
    <div className="pf-prog">
      {onRoot && nav.length > 1 ? (
        <nav className="pf-prog-nav" aria-label={programme.short + ' sections'}>
          {nav.map((s) => <a key={s.id} href={'#' + s.id}>{s.label}</a>)}
          {programme.more.map((m) => <RouterLink key={m.path} to={m.path}>{m.title}</RouterLink>)}
        </nav>
      ) : null}
      {!onRoot ? (
        <nav className="pf-prog-nav" aria-label={programme.short + ' sections'}>
          <RouterLink to={programme.root}>{programme.short} overview</RouterLink>
          {programme.sections.filter((s) => s.id !== 'about' && (s.blocks.length || s.items.length || s.contact)).map((s) => <RouterLink key={s.id} to={programme.root + '#' + s.id}>{s.label}</RouterLink>)}
        </nav>
      ) : null}
      {!onRoot ? (
        <section className="pf-prog-sec" aria-label="Text">
          <div className="pf-prog-label"><span className="pf-n">{programme.short}</span></div>
          <div className="pf-read"><ReadingBlocks blocks={intro} lede /></div>
        </section>
      ) : null}
      {sections.map((s, i) => (
        <section key={s.id} id={s.id} className={'pf-prog-sec pf-prog-' + s.id} aria-labelledby={'pf-' + s.id}>
          <div className="pf-prog-label">
            <span className="pf-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h2 id={'pf-' + s.id}>{s.label}</h2>
          </div>
          <div className={s.id === 'documents' ? 'pf-prog-docs' : 'pf-read'}>
            {s.id === 'about' ? <ReadingBlocks blocks={[...intro, ...s.blocks]} lede /> : null}
            {s.id === 'projects' ? <ReadingBlocks blocks={s.blocks} /> : null}
            {s.id === 'contact' ? <><ContactList contact={s.contact} />{s.blocks.length ? <div className="pf-contact-more"><ReadingBlocks blocks={s.blocks} /></div> : null}</> : null}
            {s.id === 'news' ? <StoryList items={s.items} /> : null}
            {s.id === 'documents' ? <Ledger docs={docs} label={programme.short + ' documents'} /> : null}
          </div>
        </section>
      ))}
      {onRoot && programme.more.length ? (
        <nav className="pf-more" aria-label={'More on ' + programme.short}>
          <p className="pf-k">More on this programme</p>
          {programme.more.map((m) => <RouterLink key={m.path} to={m.path} className="pf-more-row"><span>{m.title}</span><svg className="ico sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></RouterLink>)}
        </nav>
      ) : null}
    </div>
  )
}

/* ---------- Leadership ---------- */
export function PortraitHeader({ name, role, image, pos, kicker, size = 'lg' }: { name: string; role: string; image: string; pos?: string; kicker: string; size?: 'lg' | 'md' }) {
  return (
    <div className={'pf-portrait pf-portrait-' + size}>
      <span className="pf-portrait-ring"><img src={image} alt={name} style={{ objectPosition: pos }} /></span>
      <div className="pf-portrait-text">
        <p className="pf-k">{kicker}</p>
        <h1 className="ph-title">{name}</h1>
        <p className="pf-portrait-role">{role}</p>
        <p className="pf-portrait-org">Ministry of Finance · Federal Democratic Republic of Ethiopia</p>
      </div>
    </div>
  )
}

/** The biography stored on the Minister's page describes a former Minister. It stays, clearly marked, and is never captioned as the current Minister. */
export function ArchivedBiography({ blocks, person }: { blocks: Block[]; person: { name: string; image: string; pos?: string } }) {
  if (!blocks.length) return null
  return (
    <section className="pf-archive" aria-labelledby="pf-archive-h">
      <div className="pf-archive-head">
        <span className="pf-archive-ring"><img src={person.image} alt={person.name} style={{ objectPosition: person.pos }} /></span>
        <div>
          <p className="pf-k">Previously published biography</p>
          <h2 id="pf-archive-h">{person.name}</h2>
          <p className="pf-archive-note">This text was published on the earlier Ministry website. It describes {person.name}, a former Minister of Finance, not the current Minister.</p>
        </div>
      </div>
      <div className="pf-read"><ReadingBlocks blocks={blocks} /></div>
    </section>
  )
}

/* ---------- Photos: albums and the in-page viewer ---------- */
type Photo = { url: string; alt: string }
export function usePhotoViewer() {
  const [state, setState] = useState<{ photos: Photo[]; index: number } | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const open = useCallback((photos: Photo[], index: number, from?: HTMLElement | null) => { opener.current = from || null; setState({ photos, index }) }, [])
  const close = useCallback(() => { setState(null); setTimeout(() => opener.current?.focus(), 0) }, [])
  const viewer = state ? <PhotoViewer photos={state.photos} index={state.index} onIndex={(index) => setState({ ...state, index })} onClose={close} /> : null
  return { open, viewer }
}

function PhotoViewer({ photos, index, onIndex, onClose }: { photos: Photo[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null)
  const go = useCallback((d: number) => onIndex((index + d + photos.length) % photos.length), [index, onIndex, photos.length])
  useEffect(() => {
    closeBtn.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1) }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = prev }
  }, [go, onClose])
  const p = photos[index]
  return (
    <div className="pf-viewer" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={onClose}>
      <figure key={p.url} onClick={(e) => e.stopPropagation()}>
        <img src={p.url} alt={p.alt} />
        <figcaption><span>{p.alt}</span><small>{index + 1} of {photos.length}</small></figcaption>
      </figure>
      <button ref={closeBtn} type="button" className="pf-viewer-x" aria-label="Close photo viewer" onClick={onClose}>×</button>
      {photos.length > 1 ? <>
        <button type="button" className="pf-viewer-prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); go(-1) }}>‹</button>
        <button type="button" className="pf-viewer-next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1) }}>›</button>
      </> : null}
    </div>
  )
}

export function PhotoGrid({ photos, onOpen, className = '' }: { photos: Photo[]; onOpen: (photos: Photo[], index: number, from?: HTMLElement | null) => void; className?: string }) {
  return (
    <div className={'pf-photos ' + className}>
      {photos.map((ph, i) => (
        <button key={ph.url + i} type="button" className="pf-frame" aria-label={'Open photo: ' + ph.alt} onClick={(e) => onOpen(photos, i, e.currentTarget)}>
          <img src={ph.url} alt="" loading="lazy" />
          <span className="pf-frame-zoom" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg></span>
        </button>
      ))}
    </div>
  )
}

export function PhotoAlbums({ albums, onOpen }: { albums: { title: string; note?: string; images: Photo[] }[]; onOpen: (photos: Photo[], index: number, from?: HTMLElement | null) => void }) {
  return (
    <div className="pf-albums">
      {albums.map((a) => (
        <section key={a.title} className="pf-album" aria-label={a.title}>
          <header className="pf-album-h">
            <h2>{a.title}</h2>
            <p>{a.images.length} photographs{a.note ? <> · {a.note}</> : null}</p>
          </header>
          <PhotoGrid photos={a.images} onOpen={onOpen} />
        </section>
      ))}
    </div>
  )
}

/* ---------- Video library ---------- */
export function VideoCard({ id, title, active, onPlay }: { id: string; title: string; active: boolean; onPlay: () => void }) {
  return (
    <article className="pf-video">
      <div className="pf-video-frame">
        {active ? (
          <iframe src={'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1'} title={title} allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        ) : (
          <button type="button" className="pf-poster" aria-label={'Play ' + title} onClick={onPlay}>
            <img src={'/img/i.ytimg.com/vi/' + id + '/hqdefault.jpg'} alt="" loading="lazy" onError={(e) => { const img = e.currentTarget; if (!img.src.endsWith('/images/placeholder-photo.svg')) img.src = '/images/placeholder-photo.svg' }} />
            <span className="play pf-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z" /></svg></span>
          </button>
        )}
      </div>
      <div className="pf-video-meta">
        <h3>{title}</h3>
        <a href={'https://www.youtube.com/watch?v=' + id} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
      </div>
    </article>
  )
}

/* ---------- Small shared pieces ---------- */
export function RelatedRows({ title, links }: { title: string; links: { title: string; path: string }[] }) {
  if (!links.length) return null
  return (
    <nav className="pf-related" aria-label={title}>
      <p className="pf-k">{title}</p>
      <ul>{links.map((l) => <li key={l.path}><RouterLink to={l.path}><span>{l.title}</span><svg className="ico sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></RouterLink></li>)}</ul>
    </nav>
  )
}

