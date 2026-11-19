import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';

const API_URL = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3333/api/v1';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username') || searchParams.get('u') || '';
  let displayHandle = username ? username.replace(/^u\//i, '') : 'gamerbase-rig';
  let gpuModel = searchParams.get('gpu') || 'GeForce RTX 4070 SUPER';
  let cpuModel = searchParams.get('cpu') || 'Ryzen 7 7800X3D';
  let ramGb = Number(searchParams.get('ram') || 32);
  let resolution = searchParams.get('res') || '1440p';
  let score = Number(searchParams.get('score') || 84);
  let rankTier = 'Hardware Analyst';
  let benchmarksCount = 0;
  let karma = 0;

  if (username) {
    try {
      const res = await fetch(
        `${API_URL}/users/${encodeURIComponent(displayHandle)}/public-profile`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const data = await res.json();
        displayHandle = data?.user?.username || data?.user?.fullName || displayHandle;
        gpuModel = data?.hardwareProfile?.gpuModel || gpuModel;
        cpuModel = data?.hardwareProfile?.cpuModel || cpuModel;
        ramGb = Number(data?.hardwareProfile?.ramGb || ramGb);
        resolution = data?.hardwareProfile?.resolutionTarget || data?.hardwareProfile?.monitorResolution || resolution;
        score = Number(data?.hardwareProfile?.rigEstimatedScore || score);
        rankTier = data?.rank?.rankTier || rankTier;
        benchmarksCount = Number(data?.stats?.benchmarksCount || 0);
        karma = Number(data?.stats?.karma || data?.user?.karma || 0);
      }
    } catch {
      // keep URL/default fallback values
    }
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
          padding: '48px 56px',
          background: 'linear-gradient(135deg, #0B1120 0%, #111C2D 55%, #06281E 100%)',
          color: '#F8FAFC',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: '#00A76F',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                fontWeight: 900,
                color: '#06120E',
              }}
            >
              GB
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>GamerBase</span>
              <span style={{ fontSize: '13px', color: '#94A3B8' }}>Verified PC Rig &amp; Telemetry Card</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 20px',
              borderRadius: '999px',
              background: 'rgba(0, 167, 111, 0.16)',
              border: '1px solid rgba(91, 228, 155, 0.45)',
              color: '#5BE49B',
              fontSize: '18px',
              fontWeight: 800,
            }}
          >
            {rankTier}
          </div>
        </div>

        {/* Center Identity & Rig Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '16px', color: '#5BE49B', fontWeight: 700, textTransform: 'uppercase' }}>
                PC Gaming Battlestation
              </span>
              <span style={{ fontSize: '50px', fontWeight: 900, letterSpacing: '-0.03em' }}>
                u/{displayHandle}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                padding: '16px 26px',
                borderRadius: '18px',
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
              }}
            >
              <span style={{ fontSize: '13px', color: '#94A3B8', fontWeight: 700 }}>RIG POWER INDEX</span>
              <span style={{ fontSize: '42px', fontWeight: 900, color: '#5BE49B' }}>{score} / 100</span>
            </div>
          </div>

          {/* Hardware Cards Row */}
          <div style={{ display: 'flex', gap: '18px' }}>
            <div
              style={{
                flex: 1.3,
                display: 'flex',
                flexDirection: 'column',
                padding: '22px 24px',
                borderRadius: '18px',
                background: 'rgba(15, 23, 42, 0.78)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
              }}
            >
              <span style={{ fontSize: '13px', color: '#38BDF8', fontWeight: 800 }}>GRAPHICS CARD</span>
              <span style={{ fontSize: '26px', fontWeight: 800, marginTop: '8px' }}>{gpuModel}</span>
            </div>

            <div
              style={{
                flex: 1.3,
                display: 'flex',
                flexDirection: 'column',
                padding: '22px 24px',
                borderRadius: '18px',
                background: 'rgba(15, 23, 42, 0.78)',
                border: '1px solid rgba(91, 228, 155, 0.3)',
              }}
            >
              <span style={{ fontSize: '13px', color: '#5BE49B', fontWeight: 800 }}>PROCESSOR</span>
              <span style={{ fontSize: '26px', fontWeight: 800, marginTop: '8px' }}>{cpuModel}</span>
            </div>

            <div
              style={{
                flex: 0.7,
                display: 'flex',
                flexDirection: 'column',
                padding: '22px 24px',
                borderRadius: '18px',
                background: 'rgba(15, 23, 42, 0.78)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
              }}
            >
              <span style={{ fontSize: '13px', color: '#94A3B8', fontWeight: 800 }}>MEMORY &amp; TARGET</span>
              <span style={{ fontSize: '24px', fontWeight: 800, marginTop: '8px' }}>
                {ramGb}GB • {String(resolution).toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Telemetry */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '18px',
            borderTop: '1px solid rgba(148, 163, 184, 0.2)',
            fontSize: '18px',
            color: '#CBD5E1',
          }}
        >
          <div style={{ display: 'flex', gap: '32px' }}>
            <span>{benchmarksCount} Verified Benchmarks</span>
            <span>{karma} Contributor Karma</span>
          </div>
          <span style={{ color: '#5BE49B', fontWeight: 800 }}>gamerbase.co</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
