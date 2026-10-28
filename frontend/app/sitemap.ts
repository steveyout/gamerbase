import type { MetadataRoute } from 'next';

const STATIC_GAME_SLUGS = [
  'cyberpunk-2077',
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
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamerbase.gg';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/can-i-run-it`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/games`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/benchmarks`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/cracks`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/community`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/calculators`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/faqs`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  let gameSlugs = STATIC_GAME_SLUGS;

  try {
    const res = await fetch(`${apiUrl}/games?limit=150`, {
      next: { revalidate: 86400 },
    });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data || [];
      if (list.length > 0) {
        const fetchedSlugs = list.map((g: any) => g.slug).filter(Boolean);
        gameSlugs = Array.from(new Set([...STATIC_GAME_SLUGS, ...fetchedSlugs]));
      }
    }
  } catch (err) {
    // Graceful fallback to pre-seeded static slugs
  }

  const gameRoutes: MetadataRoute.Sitemap = gameSlugs.map((slug) => ({
    url: `${baseUrl}/games/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  return [...coreRoutes, ...gameRoutes];
}
