import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata: Metadata = {
  title: 'PC Game Crack Status & Anti-Tamper DRM Tracker',
  description:
    'Real-time tracking of PC game anti-tamper protections (Denuvo, VMProtect, EAC, Steam DRM) and DRM-Free preservation status with CPU virtualization overhead impact analysis.',
  alternates: {
    canonical: '/cracks',
  },
  openGraph: {
    title: 'PC Game Crack Status & DRM Tracker | GamerBase',
    description:
      'Live preservation tracker for PC games: Denuvo status, day-0 crack timelines, scene group releases, and hardware performance impact.',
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
