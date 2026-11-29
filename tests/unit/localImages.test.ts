import { describe, expect, it } from 'vitest'
import { IMG_PLACEHOLDER, local } from '@/lib/localImages'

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
})
