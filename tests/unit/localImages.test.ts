import { describe, expect, it } from 'vitest'
import { IMG_PLACEHOLDER, local } from '@/lib/localImages'
import { fullImage } from '@/lib/safeUrl'

describe('images shown on the public site', () => {
  it('never falls back to a remote address the content security policy would block', () => {
    expect(local('https://i.ytimg.com/vi/__no-copy-here__/hqdefault.jpg')).toBe(IMG_PLACEHOLDER)
    expect(local('https://www.mofed.gov.et/media/filer_public/__no-copy-here__.jpg')).toBe(IMG_PLACEHOLDER)
  })
  it('keeps site paths and drops unsafe values', () => {
    expect(local('/images/mof-logo.png')).toBe('/images/mof-logo.png')
    expect(local('data:image/png;base64,AAAA')).toBe('')
    expect(local('')).toBe('')
  })
  it('leaves Payload media filenames alone even when they contain __WxH (Telegram-style names)', () => {
    const u = '/api/media/file/photo_2026-12-01_16-05-53_3.jpg__1280x718_q85_subsampling-2.jpg'
    expect(fullImage(u)).toBe(u)
  })
  it('still strips old Django filer thumbnail suffixes', () => {
    expect(fullImage('/img/www.mofed.gov.et/media/filer_public_thumbnails/filer_public/ab/cd/photo.jpg__200x150_q85_subsampling-2.jpg'))
      .toBe('/img/www.mofed.gov.et/media/filer_public/ab/cd/photo.jpg')
  })
})
