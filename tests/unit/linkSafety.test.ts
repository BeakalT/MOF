import { describe, expect, it } from 'vitest'
import { safeHref, safeImageSrc, validateImageUrl, validateLink, webAddress } from '@/lib/safeUrl'
import { jsonLd } from '@/lib/jsonLd'

describe('link addresses typed by staff', () => {
  it('keeps page paths, anchors, web, mail and phone links', () => {
    for (const u of ['/about', '#faq', 'https://www.mofed.gov.et/x', 'https://a.b', 'mailto:a@b.et', 'tel:+251115']) expect(safeHref(u)).toBe(u)
  })
  it('sends a plain http:// link as https://', () => {
    expect(safeHref('http://a.b/x')).toBe('https://a.b/x')
    expect(validateLink('http://a.b')).toBe(true)
  })
  it('drops script, data, protocol-relative and malformed addresses', () => {
    for (const u of ['javascript:alert(1)', ' JavaScript:x', 'data:text/html,x', '//evil.example', '/\\evil', 'java\tscript:x', 'https://', 'about']) expect(safeHref(u)).toBeUndefined()
    expect(validateLink('javascript:alert(1)')).toMatch(/page path/)
    expect(validateLink('')).toBe(true)
  })
  it('adds https:// to a bank website typed without it', () => {
    expect(webAddress('www.cbe.com.et')).toBe('https://www.cbe.com.et')
    expect(webAddress('javascript:x')).toBeUndefined()
  })
})

describe('JSON-LD', () => {
  it('cannot close its own script tag and still parses to the same data', () => {
    const out = jsonLd({ a: '</script><script>alert(1)</script>&' })
    expect(out).not.toContain('<')
    expect(JSON.parse(out).a).toBe('</script><script>alert(1)</script>&')
  })
})

describe('image addresses', () => {
  it('accepts https and site paths and refuses everything else', () => {
    for (const u of ['https://www.mofed.gov.et/a.jpg', '/img/x.jpg', 'http://www.mofed.gov.et/b.png']) expect(safeImageSrc(u)).toMatch(/^(https:\/\/|\/)/)
    for (const u of ['javascript:alert(1)', 'data:image/png;base64,AAAA', '//evil.example/x.png', 'mailto:a@b.et', '#x', 'img/x.jpg']) expect(safeImageSrc(u)).toBeUndefined()
    expect(validateImageUrl('')).toBe(true)
    expect(validateImageUrl('data:image/png;base64,AAAA')).not.toBe(true)
  })
})
