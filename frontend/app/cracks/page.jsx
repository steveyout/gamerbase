import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import { UnifiedGamesCatalog } from 'src/components/games/unified-games-catalog';

export const revalidate = 60; // ISR: 1 minute

const API_URL = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

async function getInitialCracksData() {
  try {
    const [gamesRes, statsRes] = await Promise.all([
      fetch(`${API_URL}/games?status=cracked&page=1&limit=24`, { next: { revalidate: 60 } }),
      fetch(`${API_URL}/platform-stats`, { next: { revalidate: 60 } }),
    ]);

    const gamesJson = gamesRes.ok ? await gamesRes.json() : null;
    const statsJson = statsRes.ok ? await statsRes.json() : null;

    return {
      games: gamesJson?.data || (Array.isArray(gamesJson) ? gamesJson : []),
      meta: gamesJson?.meta || null,
      stats: statsJson || null,
    };
  } catch (error) {
    console.error('Failed to load initial cracks data:', error);
    return { games: [], meta: null, stats: null };
  }
}

export const metadata = {
  title: 'Video Game Crack Status & Scene DRM Watch | GamerBase',
  description:
    'Live real-time DRM anti-tamper tracking (Denuvo, VMProtect, Steam DRM), scene release groups, crack dates, and game performance impact.',
  alternates: {
    canonical: '/cracks',
  },
  openGraph: {
    title: 'Video Game Crack Status & Scene DRM Watch | GamerBase',
    description:
      'Real-time scene crack tracker with Denuvo status, scene group releases, bypass notes, and hardware performance tests.',
    url: 'https://gamerbase.co/cracks',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default async function CracksPage() {
  const { games, meta, stats } = await getInitialCracksData();

  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Games & DRM Watch', url: 'https://gamerbase.co/games' },
          { name: 'Crack Status', url: 'https://gamerbase.co/cracks' },
        ]}
      />

      <UnifiedGamesCatalog
        initialGames={games}
        initialMeta={meta}
        initialPlatformStats={stats}
        initialStatus="cracked"
        initialView="table"
      />
    </MainLayout>
  );
}
