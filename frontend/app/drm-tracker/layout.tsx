import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata: Metadata = {
  title: 'PC Game DRM & Anti-Cheat Compatibility Database',
  description:
    'Technical database of PC game DRM layers (Denuvo, Steam DRM, GOG DRM-Free), kernel anti-cheat systems, Linux/SteamOS Proton ratings, and CPU overhead analysis.',
  alternates: {
    canonical: '/drm-tracker',
  },
  openGraph: {
    title: 'PC Game DRM & Anti-Cheat Compatibility Database | GamerBase',
    description:
      'Compare store DRM layers, DRM-Free availability, kernel anti-cheat compatibility, Steam Deck support, and CPU frame-pacing notes.',
    url: 'https://gamerbase.co/drm-tracker',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default function DrmTrackerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Games', url: 'https://gamerbase.co/games' },
          { name: 'DRM & Anti-Cheat', url: 'https://gamerbase.co/drm-tracker' },
        ]}
      />
      {children}
    </>
  );
}
