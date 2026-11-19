import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamerbase.co';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard/',
          '/api/',
          '/auth/',
          '/auth-demo/',
          '/components/',
          '/*?*sort=*',
          '/*?*filter=*',
          '/*?*page=*',
          '/*?*search=*',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/dashboard/',
          '/api/',
          '/auth/',
          '/*?*sort=*',
          '/*?*filter=*',
          '/*?*page=*',
        ],
      },
      {
        userAgent: 'Googlebot-Image',
        allow: '/',
        disallow: [
          '/dashboard/',
          '/api/',
          '/auth/',
        ],
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: [
          '/dashboard/',
          '/api/',
          '/auth/',
          '/*?*sort=*',
          '/*?*filter=*',
          '/*?*page=*',
        ],
      },
      // Explicit AI & Generative Engine Optimization (GEO) Bot Allow Rules:
      // Enables ChatGPT Search, Perplexity, Claude, Google Gemini / AI Overviews & Apple Intelligence
      // to index GamerBase brand entity, official logo, system requirements, and hardware benchmarks.
      {
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'PerplexityBot',
          'ClaudeBot',
          'anthropic-ai',
          'Google-Extended',
          'Applebot',
          'Applebot-Extended',
          'CCBot',
          'Bytespider',
        ],
        allow: '/',
        disallow: [
          '/dashboard/',
          '/api/',
          '/auth/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
