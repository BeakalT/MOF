// Screenshots of sign-in, the code screen and the dashboard. node scripts/login-shots.mjs <outDir> [theme]
import fs from 'fs'
import { chromium } from 'playwright'
import { TOTP, Secret } from 'otpauth'
const OUT = process.argv[2] || '/tmp/shots', THEME = process.argv[3] || 'light', ROLE = process.argv[4] || 'admin'
const B = process.env.BASE_URL || 'http://localhost:3200'
const U = JSON.parse(fs.readFileSync(new URL('./.test-users.json', import.meta.url)))[ROLE]
fs.mkdirSync(OUT, { recursive: true })
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, colorScheme: THEME, extraHTTPHeaders: { 'x-forwarded-for': '10.9.' + Math.floor(Math.random() * 200) + '.1' } })
const p = await ctx.newPage()
await p.goto(B + '/admin/login', { waitUntil: 'networkidle' }); await p.waitForTimeout(600)
await p.screenshot({ path: `${OUT}/${THEME}-1-login.png` })
await p.fill('input[name="email"]', U.email); await p.fill('input[name="password"]', U.password)
await p.click('button[type="submit"]'); await p.waitForURL(/totp/, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1200)
await p.screenshot({ path: `${OUT}/${THEME}-2-code.png` })
const code = new TOTP({ secret: Secret.fromBase32(U.totpSecret), digits: 6, period: 30, algorithm: 'SHA1' }).generate()
await p.keyboard.type(code.slice(0, 4)); await p.waitForTimeout(300)
await p.screenshot({ path: `${OUT}/${THEME}-3-typing.png` })
await p.keyboard.type(code.slice(4)); await p.waitForTimeout(400)
await p.screenshot({ path: `${OUT}/${THEME}-4-verifying.png` })
await p.waitForURL(u => !/totp|login/.test(String(u)), { timeout: 30000 }).catch(() => {}); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500)
await p.screenshot({ path: `${OUT}/${THEME}-${ROLE}-5-dashboard.png`, fullPage: true })
console.log('done', p.url())
await b.close()
