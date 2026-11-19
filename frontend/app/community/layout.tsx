import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata: Metadata = {
  title: 'PC Gaming Community & Discussions',
  description:
    'Join GamerBase PC gaming forums: shader stutter fixes, graphics presets, overclocking guides, and community benchmarks.',
  alternates: {
    canonical: '/community',
  },
  openGraph: {
    title: 'GamerBase Community & Contributor Leaderboard',
    description:
      'Solve frame-time stutters, share verified benchmarks, earn Contributor Ranks, and compare optimal game settings.',
    url: 'https://gamerbase.co/community',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Community', url: 'https://gamerbase.co/community' },
        ]}
      />
      {children}
    </>
  );
}
