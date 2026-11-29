#!/usr/bin/env bash
# Puts the local copy back to how it started: the Ministry's content re-imported, demo accounts reset, audit log empty. Stop the site first.
set -e
cd "$(dirname "$0")"
rm -f mof.db mof.db-shm mof.db-wal; rm -rf media outbox data; mkdir media
npx payload run scripts/import-mofed.ts
npx payload run scripts/demo-users.ts
echo "Reset done. Start again with: bash run.sh"
