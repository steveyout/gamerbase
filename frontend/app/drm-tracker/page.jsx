import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import { UnifiedGamesCatalog } from 'src/components/games/unified-games-catalog';
import {
  SITE_URL,
  SIMILAR_SITE_KEYWORDS,
  clampTitle,
  clampDescription,
  buildOpenGraphAndTwitter,
} from 'src/utils/seo';

export const revalidate = 60;

const pageTitle = clampTitle('PC DRM & Denuvo Status Tracker');
const pageDesc = clampDescription(
  'Track active PC DRM, Denuvo protections, DRM-Free GOG releases, and CrackWatch / IsItCracked style release telemetry in real time.'
);
const canonical = `${SITE_URL}/drm-tracker/`;

export const metadata = {
  title: pageTitle,
  description: pageDesc,
  keywords: [
    ...SIMILAR_SITE_KEYWORDS,
    'DRM Tracker',
    'Denuvo Tracker',
    'DRM-Free PC Games',
  ],
  alternates: { canonical },
  ...buildOpenGraphAndTwitter({
    title: pageTitle,
    description: pageDesc,
    url: canonical,
  }),
};

const API_URL = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3333/api/v1';

async function getInitialDrmData() {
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
    console.error('Failed to load initial DRM tracker data:', error);
    return { games: [], meta: null, stats: null };
  }
}

export default async function DrmTrackerPage() {
  const { games, meta, stats } = await getInitialDrmData();

  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Games', url: 'https://gamerbase.co/games' },
          { name: 'DRM & Anti-Cheat', url: 'https://gamerbase.co/drm-tracker' },
        ]}
      />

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
