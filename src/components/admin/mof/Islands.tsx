'use client'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './icons'
import { useRouter } from 'next/navigation'

export type Point = { key: string; label: string; n: number }
export type Act = { id: string | number; text: string; at: string; ago: string; kind: 'edit' | 'publish' | 'signin' | 'security'; who: string }

/** Smooth area chart with a 7 / 30 / 90-day switch and a hover read-out. */
export function RangeChart({ title, points, fixed, empty }: { title: string; points: Point[]; fixed?: boolean; empty: string }) {
  const RANGES = [7, 30, 90] as const
  const [range, setRange] = useState<number>(30)
  const [hover, setHover] = useState<number | null>(null)
  const cur = fixed ? points : points.slice(-range)
  const prev = fixed ? [] : points.slice(-range * 2, -range)
  const total = cur.reduce((a, p) => a + p.n, 0), before = prev.reduce((a, p) => a + p.n, 0)
  const change = before ? Math.round(((total - before) / before) * 100) : null
  const W = 640, H = 210, PAD = 8
  const max = Math.max(1, ...cur.map((p) => p.n), ...prev.map((p) => p.n))
  const xy = (arr: Point[]) => arr.map((p, i) => [PAD + (i * (W - 2 * PAD)) / Math.max(1, arr.length - 1), H - 24 - (p.n / max) * (H - 48)] as const)
  const smooth = (pts: readonly (readonly [number, number])[]) => pts.reduce((d, [x, y], i, a) => {
    if (!i) return `M${x} ${y}`
    const [px, py] = a[i - 1]; const cx = (px + x) / 2
    return d + ` C${cx} ${py} ${cx} ${y} ${x} ${y}`
  }, '')
  const pc = xy(cur), pp = xy(prev)
  const line = smooth(pc), area = pc.length ? `${line} L${pc[pc.length - 1][0]} ${H - 24} L${pc[0][0]} ${H - 24} Z` : ''
  const ticks = cur.length <= 12 ? cur.map((p, i) => [i, p.label] as const) : [0, Math.floor(cur.length / 3), Math.floor((2 * cur.length) / 3), cur.length - 1].map((i) => [i, cur[i]?.label] as const)
  const h = hover !== null ? cur[hover] : null
  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    setHover(Math.max(0, Math.min(cur.length - 1, Math.round(((x - PAD) / (W - 2 * PAD)) * (cur.length - 1)))))
  }
  return (
    <div className="mdb-rc">
      <header className="mdb-head">
        <div>
          <h3>{title}</h3>
          <p className="mdb-rc__sum"><b>{(h ? h.n : total).toLocaleString('en-GB')}</b>{h ? <span>{h.label}</span> : <span>{fixed ? 'last 12 months' : `last ${range} days`}</span>}{!h && change !== null && <span className={'mdb-delta ' + (change >= 0 ? 'up' : 'down')}>{change >= 0 ? '+' : ''}{change}% on the {range} days before</span>}</p>
        </div>
        {!fixed && <div className="mdb-seg" role="group" aria-label="Period">{RANGES.map((r) => <button key={r} type="button" aria-pressed={range === r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r === 90 ? '3M' : r + 'D'}</button>)}</div>}
      </header>
      {total === 0 && !fixed ? (
        <div className="mdb-rc__empty">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={PAD} x2={W - PAD} y1={24 + f * (H - 48)} y2={24 + f * (H - 48)} className="grid" />)}
            <path d={`M${PAD} ${H - 24} C160 ${H - 60} 240 ${H - 40} 320 ${H - 80} S520 ${H - 70} ${W - PAD} ${H - 110}`} className="ghost" />
            <line x1={PAD} x2={W - PAD} y1={H - 24} y2={H - 24} className="base" />
          </svg>
          <p>{empty}</p>
        </div>
      ) : (
        <svg className="mdb-rc__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={`${title}: ${total} in the period`}>
          <defs><linearGradient id="mdbArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9a55c" stopOpacity=".38" /><stop offset="1" stopColor="#c9a55c" stopOpacity="0" /></linearGradient></defs>
          {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={PAD} x2={W - PAD} y1={24 + f * (H - 48)} y2={24 + f * (H - 48)} className="grid" />)}
          {pp.length > 1 && <path d={smooth(pp)} className="prev" />}
          <path d={area} fill="url(#mdbArea)" />
          <path d={line} className="cur" />
          {h && <><line x1={pc[hover!][0]} x2={pc[hover!][0]} y1={16} y2={H - 24} className="cross" /><circle cx={pc[hover!][0]} cy={pc[hover!][1]} r="5" className="dot" /></>}
          {ticks.map(([i, l]) => l && <text key={i} x={pc[i]?.[0]} y={H - 6} textAnchor={i === 0 ? 'start' : i === cur.length - 1 ? 'end' : 'middle'}>{l}</text>)}
        </svg>
      )}
      {!fixed && total > 0 && <p className="mdb-legend"><i className="cur" />This period<i className="prev" />The period before</p>}
    </div>
  )
}

/** Recent activity with filter tabs. */
export function ActivityTabs({ items, href, security }: { items: Act[]; href: string; security: number }) {
  const TABS: [string, string][] = [['all', 'All'], ['publish', 'Publishing'], ['edit', 'Edits'], ['signin', 'Sign-ins'], ['security', 'Security']]
  const [tab, setTab] = useState('all')
  const list = useMemo(() => items.filter((i) => tab === 'all' || i.kind === tab).slice(0, 8), [items, tab])
  return (
    <>
      <header className="mdb-head">
        <h3>Activity</h3>
        <div className="mdb-tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}{k === 'security' && security > 0 && <span className="mdb-badge">{security}</span>}</button>)}</div>
      </header>
      <ul className="mdb-feed">
        {list.map((a) => (
          <li key={a.id} className={'k-' + a.kind}>
            <span className="mdb-feed__ic"><Icon n={a.kind === 'publish' ? 'globe' : a.kind === 'signin' ? 'key' : a.kind === 'security' ? 'shield' : 'pen'} /></span>
            <span className="mdb-feed__t">{a.text}</span>
            <span className="mdb-feed__w">{a.ago}</span>
          </li>
        ))}
        {!list.length && <li className="mdb-muted">Nothing here yet.</li>}
      </ul>
      <a className="mdb-link" href={href}>Full audit log</a>
    </>
  )
}

/** Jump anywhere: Ctrl K / ⌘ K. */
export function CommandBar({ commands }: { commands: { label: string; href: string; group: string }[] }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setQ(''); setSel(0); setOpen(true) } if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 10) }, [open])
  const found = commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()))
  const go = (c?: { href: string }) => { if (c) window.location.href = c.href }
  return (
    <>
      <button type="button" className="mdb-search" onClick={() => { setQ(''); setSel(0); setOpen(true) }}><Icon n="search" /><span>Search or jump to…</span><kbd suppressHydrationWarning>{mac ? '⌘' : 'Ctrl'} K</kbd></button>
      {open && (
        <div className="mdb-cmd" role="dialog" aria-modal="true" aria-label="Jump to" onClick={() => setOpen(false)}>
          <div className="mdb-cmd__box" onClick={(e) => e.stopPropagation()}>
            <div className="mdb-cmd__in"><Icon n="search" /><input ref={input} value={q} placeholder="Type a page or an action" onChange={(e) => { setQ(e.target.value); setSel(0) }} onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(found.length - 1, s + 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)) } if (e.key === 'Enter') go(found[sel]) }} /></div>
            <ul>{found.map((c, i) => <li key={c.href + c.label}><a href={c.href} className={i === sel ? 'on' : ''} onMouseEnter={() => setSel(i)}><small>{c.group}</small>{c.label}</a></li>)}{!found.length && <li className="mdb-muted">No match.</li>}</ul>
          </div>
        </div>
      )}
    </>
  )
}

/** A figure that counts from its last value to the new one (from zero when the dashboard opens). Static for readers who prefer less motion. */
export function CountUp({ value }: { value: string }) {
  const [anim, setAnim] = useState<string | null>(null)
  const from = useRef(0)
  useEffect(() => {
    const m = /^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(value)
    const target = m ? Number(m[2].replace(/,/g, '')) : NaN
    if (!m || !Number.isFinite(target)) return
    const start = from.current
    from.current = target
    if (target === start || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const dec = (m[2].split('.')[1] || '').length, grouping = m[2].includes(','), t0 = performance.now()
    let raf = 0
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 900), n = start + (target - start) * (1 - Math.pow(1 - p, 3))
      setAnim(p < 1 ? m[1] + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: grouping }) + m[3] : null)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); setAnim(null) }
  }, [value])
  return <>{anim ?? value}</>
}

/** The time in Addis Ababa, kept current. Shown after load, so the server's clock never appears. */
export function LiveClock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Addis_Ababa' })
    const tick = () => setT(f.format(new Date()))
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 15000)
    return () => { clearTimeout(first); clearInterval(id) }
  }, [])
  return t ? <span className="mdb-clock"><i aria-hidden="true" />{t} in Addis Ababa</span> : null
}

/** Keeps the figures current: refreshes the dashboard every two minutes while it is on screen, and on a click. */
export function LiveRefresh({ every = 120 }: { every?: number }) {
  const router = useRouter()
  const [last, setLast] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  const [busy, setBusy] = useState(false)
  const refresh = React.useCallback(() => {
    setBusy(true)
    router.refresh()
    const at = Date.now()
    setLast(at)
    setNow(at)
    setTimeout(() => setBusy(false), 900)
  }, [router])
  useEffect(() => {
    const due = () => document.visibilityState === 'visible' && Date.now() - last >= every * 1000
    const tick = setInterval(() => { setNow(Date.now()); if (due()) refresh() }, 15000)
    const back = () => { if (due()) refresh() }
    document.addEventListener('visibilitychange', back)
    return () => { clearInterval(tick); document.removeEventListener('visibilitychange', back) }
  }, [every, last, refresh])
  const min = Math.floor((now - last) / 60000)
  return (
    <button type="button" className={'mdb-live' + (busy ? ' is-busy' : '')} onClick={refresh} title="Refresh the figures now">
      <span className="mdb-live__dot" aria-hidden="true" />
      <span aria-live="polite">{busy ? 'Updating…' : min < 1 ? 'Live · updated just now' : `Live · updated ${min} min ago`}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" /></svg>
    </button>
  )
}

/** A soft gold light that follows the pointer across the cards (mouse and trackpad only). */
export function Spotlight() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.mdb')
    if (!root || !window.matchMedia('(hover: hover)').matches) return
    const move = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest<HTMLElement>('.mdb-card')
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    root.addEventListener('pointermove', move, { passive: true })
    return () => root.removeEventListener('pointermove', move)
  }, [])
  return null
}

type PipeStep = { id: string; label: string; count: number; empty: string }
type PipeItem = { step: string; key: string; c: string; id: string | number; title: string; kind: string; meta: string; href: string; canAct?: boolean }

/** One item in the publishing list. Publishers can publish or send back an item in review; the server applies the usual workflow checks. */
function PipeRow({ it, onDone }: { it: PipeItem; onDone: () => void }) {
  const [mode, setMode] = useState<'idle' | 'confirm' | 'note' | 'busy' | 'done'>('idle')
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const [said, setSaid] = useState('')
  const send = async (body: object, draft: boolean, label: string) => {
    setMode('busy')
    setErr('')
    try {
      const res = await fetch(`/api/${it.c}/${it.id}${draft ? '?draft=true' : ''}`, { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      if (!res.ok) {
        const j = await res.json().catch(() => null)
        throw new Error(j?.errors?.[0]?.message || `The server refused this (${res.status}).`)
      }
      setSaid(label)
      setMode('done')
      onDone()
    } catch (e: any) {
      setErr(String(e?.message || e))
      setMode('idle')
    }
  }
  const open = <><span className="mdb-pipe__k">{it.kind}</span><span className="mdb-pipe__t">{it.title}</span><span className="mdb-pipe__m">{it.meta}</span></>
  return (
    <li className="mdb-pipe__row">
      {it.href ? <a className="mdb-pipe__open" href={it.href}>{open}</a> : <span className="mdb-pipe__open">{open}</span>}
      {it.canAct && (
        <span className="mdb-pipe__acts">
          {mode === 'idle' && <><button type="button" onClick={() => setMode('confirm')}>Publish</button><button type="button" onClick={() => setMode('note')}>Send back</button></>}
          {mode === 'confirm' && <><button type="button" className="is-primary" onClick={() => send({ _status: 'published' }, false, 'Published')}>Yes, publish</button><button type="button" onClick={() => setMode('idle')}>Cancel</button></>}
          {mode === 'note' && (
            <form onSubmit={(e) => { e.preventDefault(); if (note.trim()) send({ reviewStatus: 'changes_requested', reviewNote: note.trim() }, true, 'Sent back') }}>
              <input ref={(el) => el?.focus()} aria-label="Note for the editor" placeholder="What should change?" value={note} onChange={(e) => setNote(e.target.value)} />
              <button type="submit" className="is-primary" disabled={!note.trim()}>Send back</button>
              <button type="button" onClick={() => setMode('idle')}>Cancel</button>
            </form>
          )}
          {mode === 'busy' && <span className="mdb-pipe__busy">Saving…</span>}
          {mode === 'done' && <span className="mdb-pipe__state">{said}</span>}
        </span>
      )}
      {err && <span className="mdb-pipe__err" role="alert">{err}</span>}
    </li>
  )
}

/** The publishing row: five steps with counts. Choosing a step filters the list beneath it, in place. */
export function PublishRow({ steps, items, live, start }: { steps: PipeStep[]; items: PipeItem[]; live: string; start: string }) {
  const router = useRouter()
  const [step, setStep] = useState(start)
  const current = steps.find((s) => s.id === step) || steps[0]
  const rows = items.filter((it) => it.step === step)
  const shown = rows.slice(0, 12)
  return (
    <section className="mdb-pipe" data-card="pipeline" aria-label="Publishing">
      <div className="mdb-pipe__steps">
        {steps.map((s) => (
          <button key={s.id} type="button" className="mdb-pipe__step" aria-pressed={s.id === step} onClick={() => setStep(s.id)}>
            <b>{s.count.toLocaleString('en-GB')}</b>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      {step === 'live' || !rows.length
        ? <p className="mdb-pipe__empty">{step === 'live' && current.count ? live : current.empty}</p>
        : (
          <ul className="mdb-pipe__list">
            {shown.map((it) => <PipeRow key={it.key} it={it} onDone={() => router.refresh()} />)}
            {current.count > shown.length && <li className="mdb-pipe__more">Showing {shown.length} of {current.count.toLocaleString('en-GB')}.</li>}
          </ul>
        )}
    </section>
  )
}

type CardDef = { key: string; label: string }
const readLayout = (storeKey: string, cards: CardDef[]): { order: string[]; hidden: string[] } => {
  const base = cards.map((c) => c.key)
  try {
    const s = typeof window === 'undefined' ? null : JSON.parse(localStorage.getItem(storeKey) || 'null')
    if (s && Array.isArray(s.order)) return { order: [...s.order.filter((k: string) => base.includes(k)), ...base.filter((k) => !s.order.includes(k))], hidden: Array.isArray(s.hidden) ? s.hidden.filter((k: string) => base.includes(k)) : [] }
  } catch { /* storage blocked: use the default layout */ }
  return { order: base, hidden: [] }
}

/** Customize: each person can drag the cards into their own order and hide the ones they do not use. Saved in this browser. */
export function LayoutEditor({ cards, storeKey }: { cards: CardDef[]; storeKey: string }) {
  const [open, setOpen] = useState(false)
  const [layout, setLayout] = useState(() => readLayout(storeKey, cards))
  const [drag, setDrag] = useState<string | null>(null)
  const { order, hidden } = layout
  useEffect(() => {
    document.querySelectorAll<HTMLElement>('.mdb-grid > [data-card]').forEach((el) => {
      const i = order.indexOf(el.dataset.card || '')
      el.style.order = String(i < 0 ? order.length : i)
      if (hidden.includes(el.dataset.card || '')) el.setAttribute('data-hidden', '')
      else el.removeAttribute('data-hidden')
    })
    try { localStorage.setItem(storeKey, JSON.stringify({ order, hidden })) } catch { /* storage blocked */ }
  }, [order, hidden, storeKey])
  const move = (k: string, to: number) => setLayout((l) => { const a = l.order.filter((x) => x !== k); a.splice(Math.max(0, Math.min(to, a.length)), 0, k); return { ...l, order: a } })
  const toggle = (k: string, show: boolean) => setLayout((l) => ({ ...l, hidden: show ? l.hidden.filter((x) => x !== k) : [...l.hidden, k] }))
  const labelOf = (k: string) => cards.find((c) => c.key === k)?.label || k
  return (
    <div className="mdb-layout">
      <button type="button" className="mdb-tool" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>
        Customize
      </button>
      {open && (
        <div className="mdb-layout__panel" role="dialog" aria-label="Customize the dashboard">
          <p className="mdb-layout__hint">Drag to reorder, or use the arrows. Untick a card to hide it.</p>
          <ol>
            {order.map((k, i) => (
              <li key={k} draggable className={drag === k ? 'is-drag' : ''} onDragStart={(e) => { setDrag(k); e.dataTransfer.effectAllowed = 'move' }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (drag && drag !== k) move(drag, i); setDrag(null) }} onDragEnd={() => setDrag(null)}>
                <span className="mdb-layout__grip" aria-hidden="true">⋮⋮</span>
                <label><input type="checkbox" checked={!hidden.includes(k)} onChange={(e) => toggle(k, e.target.checked)} />{labelOf(k)}</label>
                <button type="button" aria-label={`Move ${labelOf(k)} up`} disabled={i === 0} onClick={() => move(k, i - 1)}>↑</button>
                <button type="button" aria-label={`Move ${labelOf(k)} down`} disabled={i === order.length - 1} onClick={() => move(k, i + 1)}>↓</button>
              </li>
            ))}
          </ol>
          <div className="mdb-layout__foot">
            <button type="button" onClick={() => setLayout({ order: cards.map((c) => c.key), hidden: [] })}>Reset</button>
            <button type="button" className="is-primary" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Drop files anywhere on the dashboard to upload them to Media, with a progress bar for each. */
export function DropUpload({ mediaHref }: { mediaHref: string }) {
  const router = useRouter()
  const [over, setOver] = useState(false)
  const [files, setFiles] = useState<{ key: number; name: string; pct: number; id?: string | number; err?: string }[]>([])
  useEffect(() => {
    let depth = 0
    const hasFiles = (e: DragEvent) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files')
    const patch = (key: number, p: Partial<{ pct: number; id: string | number; err: string }>) => setFiles((f) => f.map((x) => (x.key === key ? { ...x, ...p } : x)))
    const upload = (list: File[]) => list.forEach((file, n) => {
      const key = Date.now() + n
      setFiles((f) => [...f, { key, name: file.name, pct: 0 }])
      const fd = new FormData()
      fd.append('file', file)
      fd.append('_payload', JSON.stringify({ alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() }))
      const xhr = new XMLHttpRequest()
      xhr.open('POST', '/api/media')
      xhr.withCredentials = true
      xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) patch(key, { pct: Math.round((ev.loaded / ev.total) * 100) }) }
      xhr.onload = () => {
        let j: any = null
        try { j = JSON.parse(xhr.responseText) } catch { /* not JSON */ }
        if (xhr.status >= 200 && xhr.status < 300) { patch(key, { pct: 100, id: j?.doc?.id }); router.refresh() }
        else patch(key, { err: j?.errors?.[0]?.message || `The upload was refused (${xhr.status}).` })
      }
      xhr.onerror = () => patch(key, { err: 'The upload failed. Check the connection and try again.' })
      xhr.send(fd)
    })
    const enter = (e: DragEvent) => { if (hasFiles(e)) { depth++; setOver(true) } }
    const leave = (e: DragEvent) => { if (hasFiles(e)) { depth = Math.max(0, depth - 1); if (!depth) setOver(false) } }
    const overFn = (e: DragEvent) => { if (hasFiles(e)) e.preventDefault() }
    const drop = (e: DragEvent) => { if (!hasFiles(e)) return; e.preventDefault(); depth = 0; setOver(false); upload(Array.from(e.dataTransfer!.files)) }
    window.addEventListener('dragenter', enter)
    window.addEventListener('dragleave', leave)
    window.addEventListener('dragover', overFn)
    window.addEventListener('drop', drop)
    return () => { window.removeEventListener('dragenter', enter); window.removeEventListener('dragleave', leave); window.removeEventListener('dragover', overFn); window.removeEventListener('drop', drop) }
  }, [router])
  return (
    <>
      {over && <div className="mdb-drop" aria-hidden="true"><p>Drop to upload to Media</p></div>}
      {files.length > 0 && (
        <div className="mdb-uploads" role="status">
          {files.map((f) => (
            <div key={f.key} className="mdb-up">
              <b>{f.name}</b>
              {f.err ? <span className="err">{f.err}</span>
                : f.id ? <a href={`${mediaHref}/${f.id}`}>Uploaded. Add a description</a>
                : <span className="mdb-up__bar"><i style={{ width: `${f.pct}%` }} /></span>}
            </div>
          ))}
          <button type="button" className="mdb-up__clear" onClick={() => setFiles((fl) => fl.filter((x) => !x.id && !x.err))}>Clear finished</button>
        </div>
      )}
    </>
  )
}
