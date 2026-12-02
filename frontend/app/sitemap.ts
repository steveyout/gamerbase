import type { MetadataRoute } from 'next';

const STATIC_GAME_SLUGS = [
  'cyberpunk-2077',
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

const TOP_GPU_SLUGS = [
  'geforce-rtx-4070-super',
  'radeon-rx-7800-xt',
  'geforce-rtx-4090',
  'geforce-rtx-3060',
];

const TOP_COMPARISONS = [
  'geforce-rtx-4070-super-vs-radeon-rx-7800-xt',
  'geforce-rtx-4090-vs-geforce-rtx-4070-super',
  'geforce-rtx-3060-vs-geforce-gtx-1660-super',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamerbase.co';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/can-i-run-it/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/games/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/cracks/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/benchmarks/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/drm-tracker/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/privacy-policy/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/community/`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/calculators/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about-us/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/faqs/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact-us/`,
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

  // 1. Pillar Game Pages
  const gameRoutes: MetadataRoute.Sitemap = gameSlugs.map((slug) => ({
    url: `${baseUrl}/games/${slug}/`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  // 2. High-Intent Can-I-Run-It Game Landing Pages
  const canIRunItRoutes: MetadataRoute.Sitemap = gameSlugs.map((slug) => ({
    url: `${baseUrl}/games/${slug}/can-i-run-it/`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // 3. High-Intent Stutter Fix Hubs
  const stutterFixRoutes: MetadataRoute.Sitemap = gameSlugs.map((slug) => ({
    url: `${baseUrl}/games/${slug}/stutter-fix/`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // 4. Granular Programmatic GPU Benchmarks
  const benchmarkRoutes: MetadataRoute.Sitemap = [];
  for (const slug of gameSlugs.slice(0, 10)) {
    for (const gpuSlug of TOP_GPU_SLUGS) {
      benchmarkRoutes.push({
        url: `${baseUrl}/games/${slug}/benchmarks/${gpuSlug}/`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.75,
      });
    }
  }

  // 5. Direct GPU Comparison Matchups
  const comparisonRoutes: MetadataRoute.Sitemap = TOP_COMPARISONS.map((comp) => ({
    url: `${baseUrl}/compare/${comp}/`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.75,
  }));

  // 6. Voice Actor Biography & Credits SEO Pages
  let voiceActorRoutes: MetadataRoute.Sitemap = [];
  try {
    const vaRes = await fetch(`${apiUrl}/voice-actors?limit=500`, {
      next: { revalidate: 86400 },
    });
    if (vaRes.ok) {
      const vaData = await vaRes.json();
      const actorsList = Array.isArray(vaData) ? vaData : vaData.data || [];
      voiceActorRoutes = actorsList
        .map((actor: any) => actor?.slug)
        .filter(Boolean)
        .map((actorSlug: string) => ({
          url: `${baseUrl}/voice-actors/${actorSlug}/`,
          lastModified: new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }));
    }
  } catch {
    // Graceful fallback when API is offline at build time
  }

  return [
    ...coreRoutes,
    ...gameRoutes,
    ...canIRunItRoutes,
    ...stutterFixRoutes,
    ...benchmarkRoutes,
    ...comparisonRoutes,
    ...voiceActorRoutes,
  ];
}
