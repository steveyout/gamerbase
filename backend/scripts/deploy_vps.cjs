const { execFileSync } = require('child_process');

function runRemote(cmd, desc) {
  console.log(`\n>>> [VPS STEP] ${desc}...`);
  const fullBash = `
set -e
export CI=true
export PATH=$PATH:/home/steveyout/.nvm/versions/node/v22.22.3/bin
source /home/steveyout/.nvm/nvm.sh
${cmd}
`;
  try {
    const out = execFileSync('sexec', [
      'steveyout@157.173.125.157',
      '-pw=bxw30RpaZdRYLQaQ',
      '-exitZero',
      'bash',
      '-c',
      fullBash
    ], { encoding: 'utf8', timeout: 360000 });
    console.log(out);
    return out;
  } catch (err) {
    console.error(`ERROR in step ${desc}:`, err.message);
    if (err.stdout) console.log('STDOUT:', err.stdout);
    if (err.stderr) console.error('STDERR:', err.stderr);
    throw err;
  }
}

async function deploy() {
  console.log('=== STARTING FRONTEND BUILD & DEPLOY ===');

  // 1. Install deps & build frontend
  runRemote(`
    cd /home/steveyout/streaming/gamerbase/frontend
    pnpm install
    pnpm run build
    pm2 restart gamerbase-web
    sleep 3
    pm2 status gamerbase-web
  `, '1. Install frontend deps, build Next.js and restart gamerbase-web');

  // 2. Smoke Test Endpoints
  runRemote(`
    echo "=== SMOKE TEST: API GAME DETAILS ==="
    curl -s http://127.0.0.1:3333/api/v1/games/cyberpunk-2077 | grep -o '"title":"[^"]*"' | head -n 1
    echo "=== SMOKE TEST: FRONTEND WEB ==="
    curl -I -s http://127.0.0.1:3032/games/cyberpunk-2077 | head -n 5
  `, '2. Production Smoke Test');

  console.log('\n=== PRODUCTION FRONTEND BUILD & DEPLOY FINISHED SUCCESSFULLY ===');
}

deploy().catch((e) => {
  console.error('DEPLOYMENT FAILED:', e);
  process.exit(1);
});
