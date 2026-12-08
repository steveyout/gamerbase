import type { MetadataRoute } from 'next';

const STATIC_LAST_MOD = new Date('2026-12-08T00:00:00.000Z');

const FALLBACK_GAME_SLUGS = [
  'cyberpunk-2077-phantom-liberty',
  'black-myth-wukong',
  'elden-ring',
  'baldurs-gate-3',
  'dragons-dogma-2',
  'ghost-of-tsushima',
  'starfield',
  'alan-wake-2',
  'helldivers-2',
  'red-dead-redemption-2',
  'grand-theft-auto-v',
  'the-witcher-3-wild-hunt',
  'hogwarts-legacy',
  'forza-horizon-5',
  'call-of-duty-modern-warfare-iii',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://gamerbase.co').replace(/\/+$/, '');
  const apiUrl = (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3333/api/v1').replace(/\/+$/, '');

  // Focus initial crawl budget on high-value pillar routes.
  // Secondary programmatic clusters (/can-i-run-it/, /stutter-fix/, /benchmarks/[gpuSlug]/,
  // /compare/, and rich /voice-actors/ profiles) can be progressively added here as domain authority grows.
  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/can-i-run-it/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/games/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/benchmarks/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/drm-tracker/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/community/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/calculators/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about-us/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/faqs/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact-us/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  let gameRoutes: MetadataRoute.Sitemap = [];

  try {
    const res = await fetch(`${apiUrl}/games?limit=200`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data || [];
      const seenSlugs = new Set<string>();
      for (const game of list) {
        const slug = String(game?.slug || '').trim();
        if (!slug || seenSlugs.has(slug)) continue;
        seenSlugs.add(slug);
        gameRoutes.push({
          url: `${baseUrl}/games/${slug}/`,
          lastModified: game?.updatedAt ? new Date(game.updatedAt) : STATIC_LAST_MOD,
          changeFrequency: 'weekly',
          priority: 0.85,
        });
      }
    }
  } catch {
    // Graceful fallback to pre-seeded canonical slugs when API is unavailable
  }

  if (gameRoutes.length === 0) {
    gameRoutes = FALLBACK_GAME_SLUGS.map((slug) => ({
      url: `${baseUrl}/games/${slug}/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));
  }

  return [...coreRoutes, ...gameRoutes];
}
