import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';

const API_URL = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3333/api/v1';

function prettifySlug(slug: string) {
  return slug
    .split('-')
    .map((w) => (w.length <= 3 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const matchup = searchParams.get('matchup') || 'geforce-rtx-4070-super-vs-radeon-rx-7800-xt';
  const parts = matchup.split('-vs-');
  const slugA = parts[0] || 'geforce-rtx-4070-super';
  const slugB = parts[1] || 'radeon-rx-7800-xt';

  let nameA = prettifySlug(slugA);
  let nameB = prettifySlug(slugB);
  let vramA = 12;
  let vramB = 16;
  let tierA = 80;
  let tierB = 76;
  let tdpA = 220;
  let tdpB = 263;
  let verdict = `${nameA} vs ${nameB} — 1440p Gaming & Rasterization Head-to-Head`;
  let games: Array<{ gameTitle: string; gpuAFps1440p: number; gpuBFps1440p: number }> = [];

  try {
    const res = await fetch(
      `${API_URL}/compare/gpus/${encodeURIComponent(slugA)}/${encodeURIComponent(slugB)}`,
      { cache: 'no-store' }
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.gpuA && data?.gpuB) {
        nameA = data.gpuA.model || nameA;
        nameB = data.gpuB.model || nameB;
        vramA = Math.round((data.gpuA.vramMb || 8192) / 1024);
        vramB = Math.round((data.gpuB.vramMb || 8192) / 1024);
        tierA = Number(data.gpuA.syntheticTier || 75);
        tierB = Number(data.gpuB.syntheticTier || 75);
        tdpA = Number(data.gpuA.tdpWatts || 220);
        tdpB = Number(data.gpuB.tdpWatts || 250);
        verdict = data.comparisonVerdict || verdict;
        games = Array.isArray(data.gameMatrix) ? data.gameMatrix.slice(0, 3) : [];
      }
    }
  } catch {
    // use clean fallbacks
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '44px 54px',
          background: 'linear-gradient(135deg, #090D16 0%, #131B2E 50%, #091E2C 100%)',
          color: '#F8FAFC',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: '#00A76F',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '20px',
                color: '#06120E',
              }}
            >
              GB
            </div>
            <span style={{ fontSize: '22px', fontWeight: 800 }}>GamerBase GPU Benchmark Battle</span>
          </div>
          <span
            style={{
              padding: '8px 16px',
              borderRadius: '999px',
              background: 'rgba(56, 189, 248, 0.16)',
              border: '1px solid rgba(56, 189, 248, 0.45)',
              color: '#38BDF8',
              fontSize: '16px',
              fontWeight: 800,
            }}
          >
            1440P HARDWARE MATCHUP
          </span>
        </div>

        {/* VS Grid */}
        <div style={{ display: 'flex', gap: '20px', alignItems: 'stretch' }}>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              padding: '24px 28px',
              borderRadius: '18px',
              background: 'rgba(15, 23, 42, 0.85)',
              border: '2px solid rgba(0, 167, 111, 0.55)',
            }}
          >
            <span style={{ fontSize: '14px', color: '#5BE49B', fontWeight: 800 }}>CONTENDER A</span>
            <span style={{ fontSize: '30px', fontWeight: 900, marginTop: '6px' }}>{nameA}</span>
            <div style={{ display: 'flex', gap: '18px', marginTop: '14px', fontSize: '18px', color: '#CBD5E1' }}>
              <span>{vramA}GB VRAM</span>
              <span>Tier {tierA}/100</span>
              <span>{tdpA}W</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '72px',
              fontSize: '30px',
              fontWeight: 900,
              color: '#5BE49B',
            }}
          >
            VS
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              padding: '24px 28px',
              borderRadius: '18px',
              background: 'rgba(15, 23, 42, 0.85)',
              border: '2px solid rgba(56, 189, 248, 0.55)',
            }}
          >
            <span style={{ fontSize: '14px', color: '#38BDF8', fontWeight: 800 }}>CONTENDER B</span>
            <span style={{ fontSize: '30px', fontWeight: 900, marginTop: '6px' }}>{nameB}</span>
            <div style={{ display: 'flex', gap: '18px', marginTop: '14px', fontSize: '18px', color: '#CBD5E1' }}>
              <span>{vramB}GB VRAM</span>
              <span>Tier {tierB}/100</span>
              <span>{tdpB}W</span>
            </div>
          </div>
        </div>

        {/* Verdict & Top Games */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              padding: '14px 20px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.05)',
              fontSize: '18px',
              color: '#E2E8F0',
              fontWeight: 700,
            }}
          >
            {verdict.length > 125 ? `${verdict.slice(0, 122)}...` : verdict}
          </div>

          {games.length > 0 && (
            <div style={{ display: 'flex', gap: '14px' }}>
              {games.map((g) => (
                <div
                  key={g.gameTitle}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    background: 'rgba(15, 23, 42, 0.72)',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                  }}
                >
                  <span style={{ fontSize: '15px', fontWeight: 800, color: '#F8FAFC' }}>{g.gameTitle}</span>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '16px' }}>
                    <span style={{ color: '#5BE49B', fontWeight: 800 }}>{g.gpuAFps1440p} FPS</span>
                    <span style={{ color: '#38BDF8', fontWeight: 800 }}>{g.gpuBFps1440p} FPS</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '17px',
            color: '#94A3B8',
            borderTop: '1px solid rgba(148, 163, 184, 0.18)',
            paddingTop: '14px',
          }}
        >
          <span>Side-by-Side Rasterization &amp; VRAM Analysis</span>
          <span style={{ color: '#5BE49B', fontWeight: 800 }}>gamerbase.co/compare/{matchup}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
