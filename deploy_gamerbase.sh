#!/bin/bash
set -e
export CI=true
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

echo "=== 1. FETCHING & CHECKING OUT MAIN ==="
cd /home/steveyout/streaming/gamerbase
git fetch origin
git checkout -B main origin/main
git log -1 --oneline

echo "=== 2. DEPLOYING BACKEND ==="
cd /home/steveyout/streaming/gamerbase/backend
pnpm install
node ace build
cd build
pnpm install --prod
cp -f ../.env .env
node ace migration:run --force || true
pm2 restart gamerbase-api

echo "=== 3. DEPLOYING FRONTEND ==="
cd /home/steveyout/streaming/gamerbase/frontend
pnpm install
pnpm run build
pm2 restart gamerbase-web

echo "=== 4. PM2 STATUS ==="
pm2 status
echo "=== GAMERBASE DEPLOYED SUCCESSFULLY TO VPS ==="
