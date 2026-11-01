import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import { UnifiedGamesCatalog } from 'src/components/games/unified-games-catalog';

export const revalidate = 60; // ISR: 1 minute

const API_URL =
  process.env.INTERNAL_API_URL ||
  (process.env.NEXT_PUBLIC_API_URL?.includes('localhost')
    ? 'http://127.0.0.1:3333/api/v1'
    : process.env.NEXT_PUBLIC_API_URL) ||
  'http://127.0.0.1:3333/api/v1';

async function getInitialGames() {
  try {
    const res = await fetch(`${API_URL}/games?page=1&limit=24`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return { data: [], meta: null };
    const json = await res.json();
    return {
      data: json.data || (Array.isArray(json) ? json : []),
      meta: json.meta || null,
    };
  } catch (error) {
    console.error('Failed to load initial games catalog:', error);
    return { data: [], meta: null };
  }
}

export const metadata = {
  title: 'PC Game Catalog & DRM Protection Watch',
  description:
    'Browse complete PC game catalog with verified developer system requirements, real-time hardware compatibility tests, and anti-tamper crack tracking.',
  alternates: {
    canonical: '/games',
  },
  openGraph: {
    title: 'PC Game Catalog & DRM Protection Watch | GamerBase',
    description:
      'Search PC games with official developer specs, Metacritic scores, DRM protection status, and instant hardware clearance tests.',
    url: 'https://gamerbase.co/games',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default async function GamesCatalogPage() {
  const { data: games, meta } = await getInitialGames();

  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Games & DRM Watch', url: 'https://gamerbase.co/games' },
        ]}
      />

      <UnifiedGamesCatalog
        initialGames={games}
        initialMeta={meta}
        initialStatus="all"
        initialView="grid"
      />
    </MainLayout>
  );
}
