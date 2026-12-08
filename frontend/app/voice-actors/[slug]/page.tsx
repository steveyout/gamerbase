import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import {
  SITE_URL,
  clampTitle,
  clampDescription,
  ensureTrailingSlash,
  buildOpenGraphAndTwitter,
} from 'src/utils/seo';

import {
  VoiceActorDetailView,
  type VoiceActorProfileResponse,
} from './voice-actor-detail-view';

export const revalidate = 3600;

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3333/api/v1').replace(/\/+$/, '');

async function fetchVoiceActorProfile(slug: string): Promise<VoiceActorProfileResponse | null> {
  try {
    const res = await fetch(`${API_BASE}/voice-actors/${encodeURIComponent(slug)}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchVoiceActorProfile(slug);
  if (!data?.actor) {
    return {
      title: 'Voice Actor Not Found',
      robots: { index: false, follow: true },
    };
  }

  const { actor, credits } = data;
  const pageUrl = ensureTrailingSlash(`${SITE_URL}/voice-actors/${actor.slug || slug}/`);
  const title = clampTitle(`${actor.name} Voice Actor Bio & Game Credits`);
  const topRoles = credits
    .slice(0, 2)
    .map((c) => `${c.characterName} (${c.gameTitle})`)
    .join(', ');
  const description = clampDescription(
    actor.biography ||
      `Explore ${actor.name}'s voice actor biography and video game credits${topRoles ? ` including ${topRoles}` : ''} on GamerBase.`
  );
  const isThinProfile = (actor.biography || '').trim().length < 150 && (credits?.length || 0) < 2;

  return {
    title,
    description,
    ...(isThinProfile ? { robots: { index: false, follow: true } } : {}),
    keywords: [
      actor.name,
      `${actor.name} voice actor`,
      `${actor.name} video games`,
      'voice actor biography',
      'video game voice cast',
    ],
    alternates: { canonical: pageUrl },
    ...buildOpenGraphAndTwitter({
      title,
      description,
      url: pageUrl,
      imageUrl: actor.avatarUrl,
      alt: `${actor.name} Voice Actor Profile`,
    }),
  };
}

export default async function VoiceActorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchVoiceActorProfile(slug);

  if (!data?.actor) {
    notFound();
  }

  const { actor, credits } = data;
  const canonicalUrl = ensureTrailingSlash(`${SITE_URL}/voice-actors/${actor.slug || slug}/`);

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: actor.name,
    url: canonicalUrl,
    jobTitle: 'Voice Actor',
    description:
      actor.biography ||
      actor.shortBio ||
      `${actor.name} video game voice acting credits and character roles on GamerBase.`,
    ...(actor.avatarUrl ? { image: actor.avatarUrl } : {}),
    ...(actor.wikipediaUrl ? { sameAs: [actor.wikipediaUrl] } : {}),
  };

  return (
    <MainLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Games', url: `${SITE_URL}/games/` },
          { name: actor.name, url: canonicalUrl },
        ]}
      />
      <VoiceActorDetailView actor={actor} credits={credits} />
    </MainLayout>
  );
}
