import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GamerBase - PC Game Database, System Requirements & Benchmarks',
    short_name: 'GamerBase',
    description:
      'Check PC system requirements against your hardware, browse community FPS benchmarks, track DRM status, and plan PC upgrades.',
    start_url: '/',
    display: 'standalone',
    background_color: '#141A21',
    theme_color: '#00A76F',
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
