import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import { UnifiedGamesCatalog } from 'src/components/games/unified-games-catalog';

export const revalidate = 60; // ISR: 1 minute

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

async function getGames() {
  try {
    const res = await fetch(`${API_URL}/games?limit=250`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || data;
  } catch (error) {
    console.error('Failed to load games catalog:', error);
    return [];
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
  const games = await getGames();

  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Games & DRM Watch', url: 'https://gamerbase.co/games' },
        ]}
      />

      <UnifiedGamesCatalog initialGames={games} />
    </MainLayout>
  );
}
