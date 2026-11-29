// Runs the database-level and API test suites and fails (exit 1) if any check fails or a suite crashes.
// Usage: node scripts/run-suite.mjs payload   → test-workflow, test-permissions, test-notifications, test-recovery, test-media-access (talk to the database directly)
//        node scripts/run-suite.mjs api       → refreshes test accounts, then drives the running site over HTTP (BASE_URL, default http://localhost:3200)
import { spawnSync } from 'child_process'
import fs from 'fs'

const ENV = process.env.TEST_ENV_FILE || '.env'
const suites = {
  payload: [
    ['roles, two-step approval, addresses, trash', ['npx', 'tsx', `--env-file=${ENV}`, 'scripts/test-workflow.ts']],
    ['role permissions matrix', ['npx', 'tsx', `--env-file=${ENV}`, 'scripts/test-permissions.ts']],
    ['in-app notifications', ['npx', 'tsx', `--env-file=${ENV}`, 'scripts/test-notifications.ts']],
    ['two-factor recovery codes', ['npx', 'tsx', `--env-file=${ENV}`, 'scripts/test-recovery.ts']],
    ['file downloads limited to published content', ['npx', 'tsx', `--env-file=${ENV}`, 'scripts/test-media-access.ts']],
  ],
  api: [
    ['refresh test accounts', ['npx', 'tsx', `--env-file=${ENV}`, 'scripts/mkusers.ts'], { silent: true }],
    ['end-to-end API (sign-in, 2FA, lockout, publishing, uploads, mail)', ['node', 'scripts/e2e2.mjs']],
  ],
}
const which = process.argv[2]
// test-workflow and test-media-access run only against the local SQLite database (they exit 1 on anything else),
// so on PostgreSQL (CI) they are reported as skipped instead of failing the run.
const dbUrl = process.env.DATABASE_URL || (fs.existsSync(ENV) ? (fs.readFileSync(ENV, 'utf8').match(/^DATABASE_URL=(.*)$/m)?.[1] || '').trim() : '')
const SQLITE_ONLY = new Set(['scripts/test-workflow.ts', 'scripts/test-media-access.ts'])
if (!suites[which]) { console.error('Use: payload | api'); process.exit(2) }

let pass = 0, fail = 0, crashed = 0
for (const [name, cmd, opt = {}] of suites[which]) {
  if (!/^file:/.test(dbUrl) && SQLITE_ONLY.has(cmd[cmd.length - 1])) { console.log(`- ${name}: skipped (runs only against the local SQLite database)`); continue }
  const r = spawnSync(cmd[0], cmd.slice(1), { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const out = (r.stdout || '') + (r.stderr || '')
  const p = (out.match(/^PASS /gm) || []).length, f = (out.match(/^FAIL /gm) || []).length
  if (opt.silent) { if (r.status !== 0) { console.log(`✖ ${name} (exit ${r.status})\n${out.slice(-1500)}`); crashed++ } continue }
  pass += p; fail += f
  const ok = r.status === 0 && f === 0 && p > 0
  if (!ok) crashed += r.status === 0 ? 0 : 1
  console.log(`${ok ? '✔' : '✖'} ${name}: ${p} passed, ${f} failed${r.status ? `, exit ${r.status}` : ''}`)
  if (!ok) console.log(out.split('\n').filter((l) => /^FAIL|Error/.test(l)).slice(0, 15).join('\n') + (r.status ? '\n--- last output ---\n' + out.slice(-1200) : ''))
}
console.log(`\n${which}: ${pass} passed, ${fail} failed${crashed ? `, ${crashed} suite(s) crashed` : ''}`)
process.exit(fail || crashed ? 1 : 0)
