// Usage: node scripts/set-admin-path.mjs console-x7k2     (or ADMIN_PATH=/console-x7k2 node scripts/set-admin-path.mjs)
// Renames the admin route folder so it matches ADMIN_PATH, then you rebuild. Run it once per environment, before the build.
import fs from 'fs'
import path from 'path'

const group = path.resolve('src/app/(payload)')
const wanted = (process.argv[2] || process.env.ADMIN_PATH || '').replace(/^\/+|\/+$/g, '')
if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(wanted)) {
  console.error('Give one lowercase word (3-40 letters, digits or hyphens), e.g. console-x7k2')
  process.exit(1)
}
// Words the public site already uses: its system routes, plus the first part of every imported page and news address.
const index = (() => { try { return JSON.parse(fs.readFileSync('src/site/data/site-index.json', 'utf8')) } catch { return {} } })()
const firstParts = [...(index.pages || []), ...(index.articles || [])].map((p) => String(p.path || p.url || '').split('/')[1]).filter(Boolean)
const reserved = new Set(['api', 'img', 'images', 'fonts', 'media', 'stats', 'preview', 'healthz', 'readyz', 'internal', 'site-data', 'account-recovery', 'sitemap', 'reform', 'contact', 'search', ...firstParts])
if (reserved.has(wanted)) { console.error(`"${wanted}" is already used by the public site`); process.exit(1) }

const dirs = fs.readdirSync(group, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'api' && fs.existsSync(path.join(group, d.name, '[[...segments]]')))
if (dirs.length !== 1) { console.error('Could not find the admin route folder'); process.exit(1) }
const current = dirs[0].name
if (current !== wanted) fs.renameSync(path.join(group, current), path.join(group, wanted))

const layout = path.join(group, 'layout.tsx')
const src = fs.readFileSync(layout, 'utf8').replace(/from '\.\/[^/']+\/importMap\.js'/, `from './${wanted}/importMap.js'`)
fs.writeFileSync(layout, src)
console.log(`Admin route folder is now "${wanted}". Set ADMIN_PATH=/${wanted} in the environment and rebuild.`)
