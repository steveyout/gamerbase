import type { Metadata } from 'next';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata: Metadata = {
  title: 'Gamer Intelligence Community Boards & Rig Leaderboards',
  description:
    'Join GamerBase PC gaming community boards: DirectStorage stutter fixes, shader compilation fixes, overclocking guides, and contributor Rig Rankings.',
  alternates: {
    canonical: '/community',
  },
  openGraph: {
    title: 'GamerBase Intelligence Community & Rig Leaderboard',
    description:
      'Solve micro-stutters, share verified benchmarks, earn Rig Ranks (PC Rig Builder to Rig Overlord), and collaborate on optimal game settings.',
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
