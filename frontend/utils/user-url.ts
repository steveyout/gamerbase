/**
 * Shared URL-friendly username and Gravatar helpers for GamerBase.
 * Ensures all profile URLs use clean slugs without spaces (e.g. /u/pixel-hunter)
 * and all user/actor avatars use deterministic Gravatars instead of real human photos.
 */

export function toUsernameSlug(
  input: string | { username?: string; fullName?: string; displayName?: string; name?: string } | null | undefined,
  fallback = 'gamer'
): string {
  const raw =
    typeof input === 'string'
      ? input
    : input?.username || input?.fullName || input?.displayName || input?.name || ''

  const slug = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  return slug || fallback
}

export function formatGamerHandle(
  input: string | { username?: string; fullName?: string; displayName?: string; name?: string } | null | undefined,
  fallback = 'gamer'
): string {
  return toUsernameSlug(input, fallback)
}

export function getUserProfileUrl(
  input: string | { username?: string; fullName?: string; displayName?: string; name?: string } | null | undefined,
  fallback = 'gamer'
): string {
  return `/u/${toUsernameSlug(input, fallback)}`
}

/**
 * Deterministic 32-char hex digest from any string (browser & SSR safe) for Gravatar URLs
 */
export function toGravatarHash(seed: string): string {
  const clean = String(seed || 'gamerbase-player').trim().toLowerCase()
  let h1 = 0xdeadbeef ^ clean.length
  let h2 = 0x41c6ce57 ^ clean.length
  let h3 = 0x9e3779b9 ^ clean.length
  let h4 = 0x85ebca6b ^ clean.length

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
    h3 = Math.imul(h3 ^ ch, 2246822507)
    h4 = Math.imul(h4 ^ ch, 3266489909)
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  h3 = Math.imul(h3 ^ (h3 >>> 16), 2246822507) ^ Math.imul(h4 ^ (h4 >>> 13), 3266489909)
  h4 = Math.imul(h4 ^ (h4 >>> 16), 2246822507) ^ Math.imul(h3 ^ (h3 >>> 13), 3266489909)

  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, '0')
  return `${hex(h1)}${hex(h2)}${hex(h3)}${hex(h4)}`
}

export function getGravatarUrl(
  seedOrCurrentUrl: string | null | undefined,
  fallbackOrStyle: string = 'gamerbase-user',
  style: 'robohash' | 'monsterid' | 'retro' | 'wavatar' | 'identicon' = 'robohash',
  size = 240
): string {
  // If seedOrCurrentUrl is already an authentic Gravatar URL, return it directly
  if (
    seedOrCurrentUrl &&
    seedOrCurrentUrl.includes('gravatar.com/avatar/') &&
    !seedOrCurrentUrl.includes('randomuser.me') &&
    !seedOrCurrentUrl.includes('unsplash.com')
  ) {
    return seedOrCurrentUrl
  }

  const validStyles = ['robohash', 'monsterid', 'retro', 'wavatar', 'identicon']
  let effectiveStyle = style
  let effectiveSeed = seedOrCurrentUrl

  // Support calling getGravatarUrl(email, 'retro')
  if (validStyles.includes(fallbackOrStyle)) {
    effectiveStyle = fallbackOrStyle as any
    effectiveSeed = seedOrCurrentUrl || 'gamer'
  } else {
    // Calling getGravatarUrl(avatarUrl, fallbackSlug)
    if (!effectiveSeed || effectiveSeed.includes('unsplash.com') || effectiveSeed.includes('randomuser.me')) {
      effectiveSeed = fallbackOrStyle || 'gamer'
    }
  }

  const hash = toGravatarHash(effectiveSeed || 'gamer')
  return `https://www.gravatar.com/avatar/${hash}?s=${size}&d=${effectiveStyle}&r=pg`
}
