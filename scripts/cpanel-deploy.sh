#!/bin/bash
# Test deploy into a cPanel "Setup Node.js App" application (RUNBOOKS.md, "Test deploy on a cPanel server").
# Run in the cPanel Terminal (or SSH) as the account user, inside the cloned repo, after activating the app's Node
# environment (the app page in cPanel shows the "source .../activate" command):
#   bash scripts/cpanel-deploy.sh ~/mof-app
# It builds on the server, so native modules match Linux. The standalone bundle goes in <app-root>/standalone with a
# small app.js beside it, because the Node.js selector keeps <app-root>/node_modules as its own link. Uploaded media,
# the database and other runtime folders inside the bundle are kept between deploys.
set -euo pipefail
APP="${1:?Give the Node.js app root, e.g. ~/mof-app}"
SRC="$(cd "$(dirname "$0")/.." && pwd)"
cd "$SRC"
node -e 'const [a, b] = process.versions.node.split(".").map(Number); if (a < 20 || (a === 20 && b < 9)) { console.error("Node " + process.versions.node + " is too old: Next 16 needs 20.9 or newer. Choose a newer version in Setup Node.js App."); process.exit(1) }'

npm ci --no-audit --no-fund
# Same throwaway build settings as the Dockerfile: no real secrets at build time, an empty SQLite file to pre-render against.
export NEXT_TELEMETRY_DISABLED=1 SKIP_ENV_CHECK_AT_BUILD=true PAYLOAD_SECRET=build-time-placeholder-not-used-at-runtime \
  DATABASE_URL="file:$SRC/.build.db" SITE_URL=https://build.invalid
NODE_ENV=development npx tsx scripts/init-build-db.ts
npm run build:prod
rm -f "$SRC"/.build.db*

mkdir -p "$APP/standalone"
# --delete keeps the bundle exact but never touches the runtime data kept beside it
rsync -a --delete --exclude media/ --exclude outbox/ --exclude backups/ --exclude data/ --exclude '*.db' --exclude '*.db-*' --exclude public/img/ \
  "$SRC/.next/standalone/" "$APP/standalone/"
rsync -a --delete "$SRC/.next/static/" "$APP/standalone/.next/static/"
rsync -a --exclude img/ "$SRC/public/" "$APP/standalone/public/"
if [ -d "$SRC/public/img" ]; then rsync -a "$SRC/public/img/" "$APP/standalone/public/img/"; fi

cat > "$APP/app.js" <<'JS'
// Startup file for cPanel "Setup Node.js App": runs the Next standalone server kept in ./standalone.
process.chdir(__dirname + '/standalone')
require('./standalone/server.js')
JS
mkdir -p "$APP/tmp" && touch "$APP/tmp/restart.txt" # Passenger restarts the app on its next request
echo "Deployed to $APP. The app's startup file must be app.js; press Restart in Setup Node.js App if the old build still shows."
