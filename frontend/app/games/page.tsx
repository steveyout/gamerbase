import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import { UnifiedGamesCatalog } from 'src/components/games/unified-games-catalog';

export const revalidate = 60; // ISR: 1 minute

const API_URL = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

async function getInitialGames() {
  try {
    const [gamesRes, statsRes] = await Promise.all([
      fetch(`${API_URL}/games?page=1&limit=24`, { next: { revalidate: 60 } }),
      fetch(`${API_URL}/platform-stats`, { next: { revalidate: 60 } }),
    ]);

    const json = gamesRes.ok ? await gamesRes.json() : null;
    const statsJson = statsRes.ok ? await statsRes.json() : null;

    return {
      data: json?.data || (Array.isArray(json) ? json : []),
      meta: json?.meta || null,
      stats: statsJson || null,
    };
  } catch (error) {
    console.error('Failed to load initial games catalog:', error);
    return { data: [], meta: null, stats: null };
  }
}

export const metadata = {
  title: 'PC Game Catalog & System Requirements',
  description:
    'Browse the PC game catalog with verified developer system requirements, hardware compatibility checks, and DRM & anti-cheat compatibility info.',
  alternates: {
    canonical: '/games',
  },
  openGraph: {
    title: 'PC Game Catalog & System Requirements | GamerBase',
    description:
      'Search PC games with official developer specs, user ratings, DRM protection status, and instant hardware compatibility checks.',
    url: 'https://gamerbase.co/games',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default async function GamesCatalogPage() {
  const { data: games, meta, stats } = await getInitialGames();

  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Games', url: 'https://gamerbase.co/games' },
        ]}
      />

      <UnifiedGamesCatalog
        initialGames={games}
        initialMeta={meta}
        initialPlatformStats={stats}
        initialStatus="all"
        initialView="grid"
      />
    </MainLayout>
  );
}
