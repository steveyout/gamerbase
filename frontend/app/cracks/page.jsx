import { MainLayout } from 'src/layouts/main';
import { UnifiedGamesCatalog } from 'src/components/games/unified-games-catalog';
import {
  SITE_URL,
  SIMILAR_SITE_KEYWORDS,
  clampTitle,
  clampDescription,
  buildOpenGraphAndTwitter,
} from 'src/utils/seo';

export const revalidate = 60;

const pageTitle = clampTitle('PC Game Crack & DRM Status Tracker');
const pageDesc = clampDescription(
  'Live CrackWatch & IsItCracked style PC DRM tracker. Check Denuvo status, verified scene groups, protection windows, and crack updates.'
);
const canonical = `${SITE_URL}/cracks/`;

export const metadata = {
  title: pageTitle,
  description: pageDesc,
  keywords: [
    ...SIMILAR_SITE_KEYWORDS,
    'Crack Tracker',
    'Scene Release Groups',
    'Denuvo Games List',
  ],
  alternates: { canonical },
  ...buildOpenGraphAndTwitter({
    title: pageTitle,
    description: pageDesc,
    url: canonical,
  }),
};

const API_URL = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3333/api/v1';

async function getInitialCracksData() {
  try {
    const [gamesRes, statsRes] = await Promise.all([
      fetch(`${API_URL}/games?page=1&limit=24`, { next: { revalidate: 60 } }),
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
    console.error('Failed to load initial crack tracker data:', error);
    return { games: [], meta: null, stats: null };
  }
}

export default async function CracksPage() {
  const { games, meta, stats } = await getInitialCracksData();

  return (
    <MainLayout>
      <UnifiedGamesCatalog
        initialGames={games}
        initialMeta={meta}
        initialPlatformStats={stats}
        initialView="table"
        trackerMode
      />
    </MainLayout>
  );
}
