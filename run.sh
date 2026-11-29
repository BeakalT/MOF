#!/usr/bin/env bash
# Starts the Ministry of Finance website and admin on this computer. Stop with Ctrl+C.
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null; then echo "Node.js is not installed. Install the LTS version from https://nodejs.org and run this again."; exit 1; fi
MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$MAJOR" -lt 20 ]; then echo "Node.js $MAJOR is too old. Install Node 20 or newer from https://nodejs.org."; exit 1; fi
[ -f .env ] || node -e "const fs=require('fs');fs.writeFileSync('.env',fs.readFileSync('.env.local.example','utf8').replace(/^PAYLOAD_SECRET=.*$/m,'PAYLOAD_SECRET='+require('crypto').randomBytes(32).toString('hex')))"
[ -d node_modules ] || { echo "Installing (first time only, a few minutes)..."; npm install --no-audit --no-fund; }

# Pictures: saved on this computer so the site never loads images from another server.
if [ ! -f public/img/.done ]; then echo "Saving the website's images (first time only)..."; python3 scripts/fetch_images.py || echo "Some images could not be saved; run: python3 scripts/fetch_images.py"; fi

case "$(grep -E '^DATABASE_URL=' .env | cut -d= -f2-)" in file:*)
  if [ ! -f mof.db ]; then
    echo "Setting up the local database and loading the Ministry's content (first time only)..."
    npx payload run scripts/import-mofed.ts
    npx payload run scripts/demo-users.ts
  else
    echo "Checking the local database..."
    npx payload run scripts/sync-schema.ts > /tmp/mof-sync.log 2>&1 || { echo "Note: the database check reported a problem (the site will still start):"; tail -n 12 /tmp/mof-sync.log; }
  fi ;;
esac
if [ ! -d .next/standalone ] || [ -n "$(find src next.config.ts package.json -newer .next/BUILD_ID 2>/dev/null | head -1)" ]; then echo "Building (the code changed since the last build)..."; npm run build; fi

echo ""
echo "Ready:  website  http://localhost:3200   admin  http://localhost:3200/admin"
echo "Sign-in details are in README.txt"
# Only a server listening on 3200 blocks the start; a browser's leftover connections to the port do not.
if lsof -nP -tiTCP:3200 -sTCP:LISTEN >/dev/null 2>&1; then
  echo ""; echo "Port 3200 is already in use (perhaps the design preview, or an older copy):"; lsof -nP -iTCP:3200 -sTCP:LISTEN
  echo "Stop it with:  kill \$(lsof -nP -tiTCP:3200 -sTCP:LISTEN)   then run ./run.sh again."; exit 1
fi
# Built as "standalone": it starts from the standalone server.
cp -R .next/static .next/standalone/.next/ 2>/dev/null || true
cp -R public .next/standalone/ 2>/dev/null || true
case "$(grep -E '^DATABASE_URL=' .env | cut -d= -f2-)" in file:./*) export DATABASE_URL="file:$PWD/$(grep -E '^DATABASE_URL=' .env | cut -d= -f2- | sed 's#^file:\./##')" ;; esac
PORT=3200 HOSTNAME=localhost exec node --env-file=.env .next/standalone/server.js
