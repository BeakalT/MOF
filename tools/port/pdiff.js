// Pixel comparison: Vue design build (4173) vs Next port (3200)
const { chromium } = require('playwright'); const fs = require('fs')
const [,, out, widthsArg, ...paths] = process.argv
;(async () => {
  const b = await chromium.launch(); fs.mkdirSync(out, { recursive: true })
  const res = []
  for (const w of widthsArg.split(',').map(Number)) {
    for (const [name, base] of [['vue', 'http://localhost:4173'], ['next', 'http://localhost:3200']]) {
      const ctx = await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' })
      await ctx.route('**/*', r => { const u = r.request().url(); return u.startsWith(base) || u.startsWith('data:') ? r.continue() : r.abort() })
      const p = await ctx.newPage(); const errs = []
      p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text().slice(0, 300)) })
      for (const path of paths) {
        await p.goto(base + path, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => errs.push('goto ' + e.message))
        await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' })
        await p.waitForTimeout(300)
        const f = `${out}/${w}${path.replace(/\//g, '_')}_${name}.png`
        await p.screenshot({ path: f, fullPage: true })
        res.push({ w, path, name, errs: errs.splice(0) })
      }
      await ctx.close()
    }
  }
  fs.writeFileSync(out + '/errors.json', JSON.stringify(res.filter(r => r.errs.length), null, 1))
  await b.close()
})()
