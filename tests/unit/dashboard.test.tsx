import { describe, expect, it, vi } from 'vitest'
import { renderDashboard } from '../fixtures/dashboard'

// The live-refresh button calls useRouter(); outside Next there is no app router, so it gets a stand-in.
vi.mock('next/navigation', async (importOriginal) => ({ ...(await importOriginal<typeof import('next/navigation')>()), useRouter: () => ({ refresh() {} }) }))

const has = (html: string | null, ...t: string[]) => t.forEach((x) => expect(html, x).toContain(x))
const lacks = (html: string | null, ...t: string[]) => t.forEach((x) => expect(html, x).not.toContain(x))

describe('dashboard: what each role sees', () => {
  it('Super Admin sees everything', async () => {
    const h = await renderDashboard('admin')
    has(h, 'Needs approval', 'Visitors', 'Site health', 'Two-factor sign-in', 'Team', 'Most read', 'Activity', 'Service status', 'Backup', 'Manage people')
  })
  it('Publisher sees approvals, visits and health, but no audit trail, backups or account tools', async () => {
    const h = await renderDashboard('publisher')
    has(h, 'Needs approval', 'Visitors', 'Site health')
    lacks(h, '>Activity<', 'Backup', 'Two-factor sign-in', 'Manage people')
  })
  it('Editor sees their own work and the publishing rhythm, not visits or the audit trail', async () => {
    const h = await renderDashboard('editor')
    has(h, 'Your work', 'Your drafts', 'Articles published')
    lacks(h, 'Visitors', '>Activity<', 'Most read', 'Needs approval')
  })
  it('SEO Manager sees search descriptions, not visits, the team or content tools', async () => {
    const h = await renderDashboard('seo')
    has(h, 'Search descriptions')
    lacks(h, '>Activity<', 'Your work', 'Needs approval', 'New article', 'Most read', 'signed in today')
  })
  it('Auditor sees visits, security and the activity trail, but not content tools', async () => {
    const h = await renderDashboard('auditor')
    has(h, 'Visitors', 'Security events', '>Activity<')
    lacks(h, 'Your work', 'Needs approval', 'Site health', 'New story')
  })
  it('shows nothing until the authenticator step is done', async () => {
    expect(await renderDashboard('admin', false)).toBeNull()
  })
})

describe('dashboard: wording', () => {
  it('greets with a plain-language summary', async () => {
    const h = await renderDashboard('admin')
    has(h, 'The Ministry’s website is having a', 'signed in today')
  })
  it('never prints undefined, NaN or [object Object]', async () => {
    for (const role of ['admin', 'publisher', 'editor', 'seo', 'auditor']) lacks(await renderDashboard(role), 'undefined', 'NaN', '[object Object]')
  })
  it('escapes text that comes from content', async () => {
    const h = await renderDashboard('admin')
    expect(h).not.toMatch(/<script/i)
  })
})
