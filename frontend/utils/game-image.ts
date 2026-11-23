/**
 * Safe cover & banner artwork resolver for games.
 * Sanitizes missing URLs, Unsplash stock photos, and generic placeholder artwork,
 * falling back to a self-contained GamerBase title card SVG (never another game's artwork).
 */

export function isProblematicArtworkUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (trimmed.length < 8) return true;
  const lower = trimmed.toLowerCase();
  return (
    lower.includes('unsplash') ||
    lower.includes('placeholder') ||
    lower.includes('placehold.co') ||
    lower.includes('via.placeholder') ||
    lower.includes('ar5w9.jpg') ||
    lower.includes('ar4nm.jpg')
  );
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatSeedTitle(seed?: string): string {
  const cleaned = (seed || 'GamerBase')
    .replace(/--\d+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'GamerBase';
  return cleaned
    .split(' ')
    .slice(0, 5)
    .map((w) => (w.length <= 3 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function buildNeutralArtworkSvg(seed?: string, isBanner = false): string {
  const title = formatSeedTitle(seed);
  const words = title.split(' ');
  const line1 = escapeXml(words.slice(0, 3).join(' '));
  const line2 = escapeXml(words.slice(3).join(' '));
  const w = isBanner ? 1200 : 600;
  const h = isBanner ? 630 : 800;
  const titleY = isBanner ? 310 : 395;
  const fontSize = isBanner ? 52 : 40;

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`,
    '<defs>',
    '<linearGradient id="gbBg" x1="0%" y1="0%" x2="100%" y2="100%">',
    '<stop offset="0%" stop-color="#0B1120"/>',
    '<stop offset="55%" stop-color="#111C2D"/>',
    '<stop offset="100%" stop-color="#06281E"/>',
    '</linearGradient>',
    '</defs>',
    `<rect width="${w}" height="${h}" fill="url(#gbBg)"/>`,
    `<rect x="44" y="44" width="64" height="6" rx="3" fill="#00A76F"/>`,
    `<text x="44" y="88" fill="#5BE49B" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="800" letter-spacing="3">GAMERBASE DATABASE</text>`,
    `<text x="50%" y="${titleY}" text-anchor="middle" fill="#F8FAFC" font-family="system-ui, -apple-system, sans-serif" font-size="${fontSize}" font-weight="900">${line1}</text>`,
    line2
      ? `<text x="50%" y="${titleY + fontSize + 14}" text-anchor="middle" fill="#CBD5E1" font-family="system-ui, -apple-system, sans-serif" font-size="${fontSize - 6}" font-weight="800">${line2}</text>`
      : '',
    `<text x="50%" y="${h - 48}" text-anchor="middle" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600">Artwork Pending IGDB Sync</text>`,
    '</svg>',
  ]
    .filter(Boolean)
    .join('');

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function normalizeArtworkUrl(url: string): string {
  return url
    .trim()
    .replace(
      /(images\.igdb\.com\/igdb\/image\/upload\/[^/]+\/)([A-Za-z0-9._-]+)/i,
      (_match, prefix: string, file: string) => `${prefix}${file.toLowerCase()}`
    );
}

export function getSafeGameCover(url?: string | null, seed?: string): string {
  if (!isProblematicArtworkUrl(url)) {
    return normalizeArtworkUrl(url!);
  }
  return buildNeutralArtworkSvg(seed, false);
}

export function getSafeGameBanner(url?: string | null, seed?: string): string {
  if (!isProblematicArtworkUrl(url)) {
    return normalizeArtworkUrl(url!);
  }
  return buildNeutralArtworkSvg(seed, true);
}
