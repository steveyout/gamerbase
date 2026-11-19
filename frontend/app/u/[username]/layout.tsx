import type { Metadata } from 'next';
import type { ReactNode } from 'react';

interface Props {
  params: Promise<{ username: string }> | { username: string };
  children: ReactNode;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const cleanUser = decodeURIComponent(username || 'gamer').trim();
  const ogImage = `/api/og/rig?username=${encodeURIComponent(cleanUser)}`;
  const canonicalUrl = `https://gamerbase.co/u/${encodeURIComponent(cleanUser)}`;

  return {
    title: `u/${cleanUser} PC Rig & Benchmark Profile`,
    description: `View ${cleanUser}'s PC hardware specifications, benchmark submissions, rank tier, and community solutions on GamerBase.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `u/${cleanUser} — Verified PC Rig Card | GamerBase`,
      description: `Inspect CPU, GPU, RAM specs, and verified FPS benchmarks from u/${cleanUser}.`,
      url: canonicalUrl,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `u/${cleanUser} PC Rig Card`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `u/${cleanUser} PC Rig Card | GamerBase`,
      description: `Hardware profile and FPS benchmark stats for u/${cleanUser}.`,
      images: [ogImage],
    },
  };
}

export default function UserProfileLayout({ children }: { children: ReactNode }) {
  return children;
}
