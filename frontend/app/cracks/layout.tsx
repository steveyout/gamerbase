import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata: Metadata = {
  title: 'PC Game Crack Status & Scene DRM Tracker | GamerBase',
  description:
    'Live real-time PC game crack status, scene release groups (RUNE, EMPRESS, FLT, CODEX), days-to-crack protection windows, Denuvo tracking, and DRM-Free builds.',
  alternates: {
    canonical: '/cracks',
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: 'PC Game Crack Status & Scene DRM Tracker | GamerBase',
    description:
      'Real-time crack status tracker with verified scene groups, bypass dates, days-to-crack telemetry, Denuvo status, and hardware compatibility.',
    url: 'https://gamerbase.co/cracks',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default function CracksLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Crack Tracker', url: 'https://gamerbase.co/cracks' },
        ]}
      />
      {children}
    </>
  );
}
