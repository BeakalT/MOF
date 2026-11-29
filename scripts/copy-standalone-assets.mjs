/**
 * Runs after `next build` (npm run build). Puts the static files next to the standalone server, as run.sh does
 * on every start, so `node .next/standalone/server.js` started by hand still serves CSS, scripts and images.
 * The Docker image uses build:prod and copies these itself. Safe to run more than once.
 */
import { cpSync, existsSync } from 'node:fs'

if (!existsSync('.next/standalone')) {
  console.log('No standalone build found; nothing to copy.')
} else {
  cpSync('.next/static', '.next/standalone/.next/static', { recursive: true })
  if (existsSync('public')) cpSync('public', '.next/standalone/public', { recursive: true })
  console.log('Copied .next/static and public into .next/standalone.')
}
