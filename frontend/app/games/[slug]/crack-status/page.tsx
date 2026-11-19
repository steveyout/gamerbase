import { permanentRedirect } from 'next/navigation';

interface Props {
  params: Promise<{ slug: string }> | { slug: string };
}

export default async function CrackStatusRedirectPage({ params }: Props) {
  const { slug } = await params;
  permanentRedirect(`/games/${encodeURIComponent(slug)}/drm-info`);
}
