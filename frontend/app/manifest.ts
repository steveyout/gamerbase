import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GamerBase - Gaming Intelligence & Hardware Compatibility Platform',
    short_name: 'GamerBase',
    description:
      'All-in-one gaming intelligence: Gamerbase Game Database & Backlog, "Can I Run It" compatibility engine, crowdsourced telemetry benchmarks, Reddit-style community discussions, and precision hardware calculators.',
    start_url: '/',
    display: 'standalone',
    background_color: '#030712',
    theme_color: '#00F0FF',
    orientation: 'any',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
    categories: ['games', 'entertainment', 'utilities'],
  };
}
