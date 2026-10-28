import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata: Metadata = {
  title: 'Crowdsourced Telemetry Benchmarks & Real-World FPS Database',
  description:
    'Compare real-world PC gaming framerates, 1% low frame pacing, and hardware stability scores submitted by verified PC builders.',
  alternates: {
    canonical: '/benchmarks',
  },
  openGraph: {
    title: 'Crowdsourced PC Gaming Benchmarks & 1% Lows | GamerBase',
    description:
      'Verified GPU and CPU performance telemetry from real gamers. Filter by resolution, ray tracing, and DLSS/FSR presets.',
    url: 'https://gamerbase.gg/benchmarks',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default function BenchmarksLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.gg' },
          { name: 'Benchmarks', url: 'https://gamerbase.gg/benchmarks' },
        ]}
      />
      {children}
    </>
  );
}
