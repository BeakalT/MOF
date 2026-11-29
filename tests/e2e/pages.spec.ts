import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('a news story is accessible and complete', async ({ page }) => {
  await page.goto('/press-media/news/')
  const href = await page.locator('a[href^="/blog/"]').first().getAttribute('href')
  await page.goto(href!)
  await page.waitForLoadState('networkidle')
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' })
  expect(await page.locator('h1').count(), href!).toBe(1)
  const v = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations
  expect(v.map((x) => `${x.id}: ${x.nodes[0]?.target.join(' ')}`), href!).toEqual([])
})

test('the site works on a narrow phone without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  for (const p of ['/', '/resources/budget/', '/press-media/news/', '/reform/', '/contact/']) {
    await page.goto(p)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, p).toBeLessThanOrEqual(1)
  }
})

test('site search finds pages and documents', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /search/i }).first().click()
  await page.keyboard.type('budget')
  await expect(page.locator('dialog[open]')).toContainText(/budget/i)
})

test('old addresses without the trailing slash still land', async ({ page }) => {
  const r = await page.goto('/resources/budget')
  expect(new URL(page.url()).pathname).toBe('/resources/budget/')
  expect(r?.status()).toBe(200)
})
