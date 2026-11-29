'use client'
/* eslint-disable react-hooks/rules-of-hooks, react-hooks/refs -- ref(), computed(), watch() are hooks under Vue's names; the generated components call them unconditionally at the top of each render. */
/**
 * A small Vue-style state layer for React.
 * The public site was designed in Vue (Figma Make). Its components were ported to React with their logic intact,
 * so they keep Vue's vocabulary: ref(), computed(), watch(). This file gives those words React behaviour.
 */
import NextLink from 'next/link'
import { usePathname, useRouter as useNextRouter } from 'next/navigation'
import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useLayoutEffect, useReducer, useRef, type ReactElement, type ReactNode } from 'react'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/* Every change bumps the epoch; computed values are cached until the next change. */
let epoch = 0
export type Ref<T> = { value: T }

export function ref<T>(initial: T): Ref<T> {
  const [, force] = useReducer((x: number) => x + 1, 0)
  const box = useRef<Ref<T> | null>(null)
  if (!box.current) {
    let v = initial
    box.current = {
      get value() { return v },
      set value(n: T) { if (Object.is(n, v)) return; v = n; epoch++; force() },
    }
  }
  return box.current
}
export const shallowRef = ref

/** A ref bound to an element (`ref="x"` in the template). Setting it never re-renders. */
export function elRef<T>(initial: T): Ref<T> {
  const box = useRef<Ref<T> | null>(null)
  if (!box.current) box.current = { value: initial }
  return box.current
}

export function reactive<T extends object>(initial: T): T {
  const [, force] = useReducer((x: number) => x + 1, 0)
  const box = useRef<T | null>(null)
  if (!box.current) box.current = new Proxy({ ...initial }, { set(t, k, v) { if ((t as any)[k] === v) return true; (t as any)[k] = v; epoch++; force(); return true } })
  return box.current
}

export function computed<T>(fn: () => T): Ref<T> {
  const box = useRef<{ fn: () => T; at: number; v?: T; r: Ref<T> } | null>(null)
  if (!box.current) {
    const b: any = { fn, at: -1 }
    b.r = { get value() { if (b.at !== epoch) { b.v = b.fn(); b.at = epoch } return b.v } }
    box.current = b
  }
  const b = box.current!
  b.fn = fn
  b.at = -1 // props or route may have changed since last render
  return b.r
}

type Source<T> = Ref<T> | (() => T)
const read = <T,>(s: Source<T>) => (typeof s === 'function' ? (s as () => T)() : s.value)

export function watch<T>(source: Source<T> | Source<any>[], cb: (v: T, old: T | undefined) => void, opts?: { immediate?: boolean }) {
  const value = Array.isArray(source) ? source.map(read) : read(source as Source<T>)
  const prev = useRef<{ v: any; first: boolean }>({ v: value, first: true })
  const cbRef = useRef(cb); cbRef.current = cb
  const key = Array.isArray(value) ? value : [value]
  useEffect(() => {
    const p = prev.current
    if (p.first) { p.first = false; if (opts?.immediate) cbRef.current(value as T, undefined); return }
    const changed = Array.isArray(value) ? (value as any[]).some((v, i) => !Object.is(v, p.v[i])) : !Object.is(value, p.v)
    const old = p.v; p.v = value
    if (changed) cbRef.current(value as T, old)
  }, key) // eslint-disable-line react-hooks/exhaustive-deps
}
export function watchEffect(fn: () => void) { useEffect(() => { fn() }) }

export function onMounted(fn: () => void) { const r = useRef(fn); r.current = fn; useEffect(() => { r.current() }, []) }
export function onBeforeUnmount(fn: () => void) { const r = useRef(fn); r.current = fn; useEffect(() => () => r.current(), []) }
export const onUnmounted = onBeforeUnmount
export const nextTick = (fn?: () => void) => new Promise<void>(res => setTimeout(() => { fn?.(); res() }, 0))

/* Router */
export const RouteMeta = createContext<{ title?: string; path?: string }>({})
export function useRoute() {
  const meta = useContext(RouteMeta)
  const current = usePathname()
  const pathname = meta.path || current || '/'
  const path = pathname.endsWith('/') ? pathname : pathname + '/'
  const hash = typeof window === 'undefined' ? '' : window.location.hash
  return { path, fullPath: path + hash, hash, meta: meta || {}, query: {} as Record<string, string> }
}
export function useRouter() {
  const r = useNextRouter()
  return { push: (to: string) => r.push(to), replace: (to: string) => r.replace(to), back: () => r.back() }
}
export function RouterLink({ to: rawTo, children, ...rest }: { to: string | { path: string; query?: Record<string, string>; hash?: string }; children?: ReactNode; [k: string]: any }) {
  const pathname = usePathname() || '/'
  const to = typeof rawTo === 'string' ? rawTo : rawTo.path + (rawTo.query && Object.keys(rawTo.query).length ? '?' + new URLSearchParams(rawTo.query).toString() : '') + (rawTo.hash || '')
  const target = to.split('#')[0]
  const exact = target === pathname || target === pathname + '/'
  const cls = [rest.className, exact ? 'router-link-active router-link-exact-active' : ''].filter(Boolean).join(' ') || undefined
  return <NextLink href={to} scroll={false} {...rest} className={cls} aria-current={exact ? 'page' : rest['aria-current']}>{children}</NextLink>
}

/** Same scrolling as the design's router: top of the page on navigation, or the #anchor 120px below the header. */
export function ScrollManager() {
  const pathname = usePathname()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const hash = window.location.hash
    const smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    const el = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: smooth as ScrollBehavior })
    else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

/** `<component :is>`: RouterLink or a plain tag. */
export function Dyn({ is, children, ...rest }: { is: any; children?: ReactNode; [k: string]: any }) {
  if (is === 'RouterLink' || is === RouterLink) return <RouterLink to={rest.to} {...rest}>{children}</RouterLink>
  const Tag = is || 'div'
  return <Tag {...rest}>{children}</Tag>
}

/** Vue's <Transition>: plays the enter animation when its child appears or changes key. */
export function Transition({ name = 'v', children }: { name?: string; mode?: string; appear?: boolean; children?: ReactNode }) {
  const child = Children.toArray(children).find(isValidElement) as ReactElement<any> | undefined
  const el = useRef<HTMLElement | null>(null)
  const key = child ? String(child.key ?? 'k') : 'none'
  const seen = useRef(false)
  useIsoLayoutEffect(() => {
    const node = el.current
    if (!node || !seen.current) { seen.current = true; return }
    node.classList.add(`${name}-enter-from`, `${name}-enter-active`)
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => { node.classList.remove(`${name}-enter-from`); node.classList.add(`${name}-enter-to`) }))
    const done = () => node.classList.remove(`${name}-enter-active`, `${name}-enter-to`)
    node.addEventListener('transitionend', done, { once: true }); node.addEventListener('animationend', done, { once: true })
    const t = setTimeout(done, 1200)
    return () => { cancelAnimationFrame(raf); clearTimeout(t) }
  }, [key, !!child])
  if (!child) return null
  const own = (child as any).props?.ref
  return cloneElement(child, { ref: (n: HTMLElement | null) => { el.current = n; if (typeof own === 'function') own(n); else if (own) own.current = n } } as any)
}

/* Template helpers (used by the compiled templates) */
export function cx(...parts: any[]): string | undefined {
  const out: string[] = []
  const add = (p: any) => {
    if (!p) return
    if (typeof p === 'string') out.push(p)
    else if (Array.isArray(p)) p.forEach(add)
    else if (typeof p === 'object') for (const k in p) if (p[k]) out.push(k)
  }
  parts.forEach(add)
  return out.length ? out.join(' ').trim() : undefined
}
const camel = (s: string) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
export function sx(...parts: any[]): Record<string, any> | undefined {
  const out: Record<string, any> = {}
  const add = (p: any) => {
    if (!p) return
    if (Array.isArray(p)) return p.forEach(add)
    if (typeof p === 'string') {
      p.split(';').forEach(d => { const i = d.indexOf(':'); if (i > 0) { const k = d.slice(0, i).trim(); out[k.startsWith('--') ? k : camel(k)] = d.slice(i + 1).trim() } })
      return
    }
    for (const k in p) { const v = p[k]; if (v === undefined || v === null || v === false) continue; out[k.startsWith('--') ? k : camel(k)] = v }
  }
  parts.forEach(add)
  return Object.keys(out).length ? out : undefined
}
/** v-bind="object": rename Vue attribute names to React's. */
const ATTR: Record<string, string> = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', colspan: 'colSpan', rowspan: 'rowSpan', autocomplete: 'autoComplete', srcset: 'srcSet', crossorigin: 'crossOrigin', referrerpolicy: 'referrerPolicy', allowfullscreen: 'allowFullScreen', frameborder: 'frameBorder', inputmode: 'inputMode', enterkeyhint: 'enterKeyHint', datetime: 'dateTime', fetchpriority: 'fetchPriority' }
export function vb(o: any): Record<string, any> {
  if (!o) return {}
  const out: Record<string, any> = {}
  for (const k in o) {
    const v = o[k]
    if (k === 'class') out.className = cx(v)
    else if (k === 'style') out.style = sx(v)
    else out[ATTR[k] || k] = v
  }
  return out
}
export function vfor<T>(src: any, fn: (item: any, key: any, index: number) => T): T[] {
  if (src == null) return []
  if (typeof src === 'number') return Array.from({ length: src }, (_, i) => fn(i + 1, i, i))
  if (typeof src === 'string' || Array.isArray(src)) return Array.from(src as any, (v, i) => fn(v, i, i))
  if (typeof src[Symbol.iterator] === 'function') return Array.from(src as Iterable<any>, (v, i) => fn(v, i, i))
  return Object.keys(src).map((k, i) => fn(src[k], k, i))
}
/** {{ }} output, as Vue prints it. */
export function ds(v: any): string {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (Array.isArray(v) || (typeof v === 'object' && v.toString === Object.prototype.toString)) return JSON.stringify(v, null, 2)
  return String(v)
}
