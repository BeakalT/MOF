'use client'
/**
 * Quiet, one-time motion for the public site.
 * - CountUp: a figure counts up once when it first scrolls into view.
 * - SiteMotion: header hairline on scroll, section arrivals, inner-page entrance, image fade-in.
 * Everything starts from the finished state on the server, so nothing is hidden if scripts fail,
 * and nothing moves for visitors who ask for reduced motion. Styles live in styles/motion.css.
 */
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type HTMLAttributes } from 'react'

const reduced = () => typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches
const belowFold = (el: Element, f = 0.85) => el.getBoundingClientRect().top > window.innerHeight * f

/** "26.6% → 11.7%" → every number counts up from zero, keeping its decimals. Screen readers always get the final text. */
export function CountUp({ text, ms = 1200, ...rest }: { text: string; ms?: number } & HTMLAttributes<HTMLSpanElement> & Record<string, unknown>) {
  const [shown, setShown] = useState(text)
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el || reduced() || !('IntersectionObserver' in window) || !belowFold(el)) return
    const frame = (p: number) => text.replace(/\d+(?:\.\d+)?/g, (m) => (parseFloat(m) * p).toFixed((m.split('.')[1] || '').length))
    setShown(frame(0))
    let raf = 0
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      const start = performance.now()
      const step = (t: number) => {
        const p = Math.min((t - start) / ms, 1)
        setShown(frame(1 - Math.pow(1 - p, 3)))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [text, ms])
  const hidden = rest['aria-hidden'] === 'true' || rest['aria-hidden'] === true
  return (
    <span {...rest} ref={box}>
      {hidden ? shown : <><span className="mx-sr">{text}</span><span aria-hidden="true">{shown}</span></>}
    </span>
  )
}

/* Homepage sections that fade up the first time they enter the view (the hero is already on screen). */
const HOME = '#main-content > section:not(.hero):not(.vid-sec):not(.mm)'
/* Inner pages: blocks after the first, and headings whose rule draws on arrival. */
const INNER = 'main.main > :not(:first-child), .prose h2, .dir-head, .map-col h2, .bx-head, .mv, .duties, .related, .pf-prog-sec, .pf-year, .pf-dir-group, .pf-album, .pf-related, .pf-leaders, .pf-archive, .pf-read > h2, .pf-art-mast, .pf-art-byline, .pf-art-docs, .pf-art-gallery, .pf-art-seal, .pf-art-foot, .more.pf-more, .ab-band:not(.ab-intro)'
/* Reform pages keep their own scroll story; they only get the shared arrival on the agenda's section heads and cards. */
const REFORM = '.ra-sh, .ra-doc, .ra-areas'
/* Photos that fade in once they have loaded. */
const PHOTOS = '.hero-media img, .art-lead img, .page-fig img, .nw-feat-media img, .news-lead img, .ph-photo img, .lp-card img'

/* Pages kept exactly as designed, with no motion added. */
const STILL = ['/minister-message/']

export function SiteMotion() {
  const path = usePathname()
  const still = STILL.includes(path.endsWith('/') ? path : path + '/')

  // Gold hairline under the sticky header once the page scrolls.
  useEffect(() => {
    const root = document.documentElement
    const on = () => root.toggleAttribute('data-mx-scrolled', window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    document.documentElement.toggleAttribute('data-mx-off', still)
    if (still || reduced() || !('IntersectionObserver' in window)) return
    let io: IntersectionObserver | undefined
    const raf = requestAnimationFrame(() => {
      const home = path === '/'
      // Inner page entrance: the title and the first block fade up once.
      if (!home) document.querySelectorAll('.ph-in, main.main > :first-child').forEach((el) => { el.classList.remove('mx-enter'); void (el as HTMLElement).offsetWidth; el.classList.add('mx-enter') })
      io = new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) { e.target.setAttribute('data-mx', 'in'); io?.unobserve(e.target) }
      }, { rootMargin: '0px 0px -8% 0px' })
      document.querySelectorAll(path.startsWith('/reform/') ? REFORM : home ? HOME : INNER).forEach((el) => {
        if (el.getAttribute('data-mx') === 'in') return
        if (!belowFold(el, 0.92)) { el.removeAttribute('data-mx'); return }
        el.setAttribute('data-mx', 'wait')
        io!.observe(el)
      })
      document.querySelectorAll<HTMLImageElement>(PHOTOS).forEach((img) => {
        if (img.complete) return
        img.setAttribute('data-mx-img', 'wait')
        const done = () => img.setAttribute('data-mx-img', 'in')
        img.addEventListener('load', done, { once: true })
        img.addEventListener('error', done, { once: true })
      })
    })
    return () => {
      cancelAnimationFrame(raf); io?.disconnect()
      document.querySelectorAll('[data-mx="wait"]').forEach((el) => el.removeAttribute('data-mx'))
    }
  }, [path, still])

  return null
}
