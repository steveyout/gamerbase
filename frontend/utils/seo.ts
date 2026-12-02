export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://gamerbase.co').replace(/\/+$/, '');

export const SIMILAR_SITE_KEYWORDS = [
  'GamerBase',
  'CrackWatch',
  'CrackWatch alternative',
  'IsItCracked',
  'GameStatus',
  'PC Game Crack Tracker',
  'Denuvo Crack Status',
  'CanYouRunIt',
  'Can I Run It',
  'SystemRequirementsLab',
  'PCGameBenchmark',
  'PCGamingWiki',
  'SteamDB',
  'PC System Requirements',
  'FPS Benchmarks',
  'GPU Bottleneck Calculator',
  'PC Gaming Database',
];

export function ensureTrailingSlash(urlOrPath: string): string {
  const raw = String(urlOrPath || '').trim();
  if (!raw) return `${SITE_URL}/`;
  if (raw.includes('#') || raw.includes('?')) {
    const [base, rest] = raw.split(/([?#].*)/, 2);
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return `${normalizedBase}${rest || ''}`;
  }
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export function clampTitle(rawTitle: string, maxLen = 48): string {
  const cleaned = String(rawTitle || '')
    .replace(/\s*\|\s*GamerBase\s*$/i, '')
    .replace(/\s*-\s*GamerBase\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  const sliced = cleaned.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 18 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

export function clampDescription(rawDesc: string, maxLen = 152): string {
  const cleaned = String(rawDesc || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  const sliced = cleaned.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 60 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

export function buildOpenGraphAndTwitter({
  title,
  description,
  url,
  imageUrl,
  alt,
}: {
  title: string;
  description: string;
  url: string;
  imageUrl?: string | null;
  alt?: string;
}) {
  const safeUrl = ensureTrailingSlash(url);
  const resolvedImage = imageUrl && String(imageUrl).trim()
    ? String(imageUrl).trim()
    : `${SITE_URL}/icon-512.png`;
  const isLocalRelative = resolvedImage.startsWith('/');
  const absoluteImage = isLocalRelative ? `${SITE_URL}${resolvedImage}` : resolvedImage;

  return {
    openGraph: {
      type: 'website' as const,
      locale: 'en_US',
      siteName: 'GamerBase',
      url: safeUrl,
      title,
      description,
      images: [
        {
          url: absoluteImage,
          width: 1200,
          height: 630,
          alt: alt || title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title,
      description,
      images: [absoluteImage],
      creator: '@GamerBaseGG',
      site: '@GamerBaseGG',
    },
  };
}
