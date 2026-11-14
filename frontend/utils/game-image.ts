/**
 * Safe cover & banner artwork resolver for games.
 * Automatically sanitizes invalid URLs, Unsplash stock photos, and placeholder paths,
 * falling back to authentic high-resolution IGDB cover artwork.
 */

const AUTHENTIC_IGDB_FALLBACKS = [
  'co836x', // Black Myth: Wukong
  'co6qj3', // Cyberpunk 2077
  'co899f', // Elden Ring
  'co644w', // Final Fantasy XVI
  'co670h', // Alan Wake 2
  'co6s8k', // Ghost of Tsushima
  'co7k5x', // Helldivers 2
  'co215n', // Red Dead Redemption 2
  'co5vMG', // Baldur's Gate 3
  'co6jar', // Marvel's Spider-Man 2
  'co811s', // Horizon Forbidden West
  'co5s5v', // God of War Ragnarök
  'co5H39', // Starfield
  'co7zwj', // Star Wars Jedi: Survivor
];

export function getSafeGameCover(url?: string | null, seed?: string): string {
  if (url && typeof url === 'string') {
    const trimmed = url.trim();
    const lower = trimmed.toLowerCase();
    const isProblematic =
      lower.includes('unsplash') ||
      lower.includes('placeholder') ||
      lower.includes('placehold.co') ||
      lower.includes('via.placeholder') ||
      trimmed.length < 8;

    if (!isProblematic) {
      return trimmed;
    }
  }

  const hash = Math.abs((seed || 'gamerbase').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0));
  const imgId = AUTHENTIC_IGDB_FALLBACKS[hash % AUTHENTIC_IGDB_FALLBACKS.length];
  return `https://images.igdb.com/igdb/image/upload/t_cover_big/${imgId}.jpg`;
}

export function getSafeGameBanner(url?: string | null, seed?: string): string {
  if (url && typeof url === 'string') {
    const trimmed = url.trim();
    const lower = trimmed.toLowerCase();
    const isProblematic =
      lower.includes('unsplash') ||
      lower.includes('placeholder') ||
      lower.includes('placehold.co') ||
      lower.includes('via.placeholder') ||
      trimmed.length < 8;

    if (!isProblematic) {
      return trimmed;
    }
  }

  return 'https://images.igdb.com/igdb/image/upload/t_1080p/ar5w9.jpg';
}
