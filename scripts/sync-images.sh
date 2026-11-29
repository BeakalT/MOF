#!/usr/bin/env bash
# Copy public/img (or dist/public-img.tar.gz) to a test/staging host.
# Usage:
#   HOST=user@test.example.com DIR=/opt/mof bash scripts/sync-images.sh
# Optional: ARCHIVE=1 to send the tarball instead of rsync'ing the folder.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${HOST:?Set HOST=user@host}"
DIR="${DIR:-/opt/mof}"

if [[ "${ARCHIVE:-0}" == "1" ]]; then
  [[ -f dist/public-img.tar.gz ]] || tar -czf dist/public-img.tar.gz -C public img
  echo "Uploading dist/public-img.tar.gz → $HOST:$DIR/"
  rsync -avP dist/public-img.tar.gz "$HOST:$DIR/"
  ssh "$HOST" "mkdir -p '$DIR/public' && tar -xzf '$DIR/public-img.tar.gz' -C '$DIR/public' && touch '$DIR/public/img/.done'"
else
  [[ -d public/img ]] || { echo "public/img missing; run: python3 scripts/fetch_images.py"; exit 1; }
  echo "Rsync public/img → $HOST:$DIR/public/img/"
  ssh "$HOST" "mkdir -p '$DIR/public/img'"
  rsync -a --info=progress2 public/img/ "$HOST:$DIR/public/img/"
  ssh "$HOST" "touch '$DIR/public/img/.done'"
fi
echo "Done. On the host, keep compose's ./public/img:/app/public/img:ro mount."
