/**
 * Canonical verified IGDB artwork and official PC requirements overrides
 * for curated games so stale or mismatched DB rows never render wrong covers,
 * generic placeholder banners (ar4nm.jpg / ar5w9.jpg), or inflated system tiers.
 */

export interface CuratedArtworkOverride {
  igdbId: number
  coverUrl: string
  bannerUrl: string
}

export interface CuratedRequirementItem {
  id: number
  gameId: number
  tier: 'minimum' | 'recommended' | 'ultra'
  cpuLabel: string
  gpuLabel: string
  cpuTier: number
  gpuTier: number
  minRamGb: number
  minVramGb: number
  storageGb: number
  os: string
  directX: string
  targetResolution: string
  targetFps: number
}

const igdbCover = (imageId: string) =>
  `https://images.igdb.com/igdb/image/upload/t_cover_big/${imageId.toLowerCase()}.jpg`

const igdbBanner = (imageId: string) =>
  `https://images.igdb.com/igdb/image/upload/t_1080p/${imageId.toLowerCase()}.jpg`

export const CURATED_GAME_ARTWORK: Record<string, CuratedArtworkOverride> = {
  'cyberpunk-2077-phantom-liberty': {
    igdbId: 215769,
    coverUrl: igdbCover('co7566'),
    bannerUrl: igdbBanner('ar2cnt'),
  },
  'cyberpunk-2077': {
    igdbId: 1877,
    coverUrl: igdbCover('coaih8'),
    bannerUrl: igdbBanner('ig0frvvkkz4jx7cyqt3f'),
  },
  'elden-ring': {
    igdbId: 119133,
    coverUrl: igdbCover('co4jni'),
    bannerUrl: igdbBanner('ar3m1o'),
  },
  'black-myth-wukong': {
    igdbId: 136879,
    coverUrl: igdbCover('co8h3y'),
    bannerUrl: igdbBanner('ar4owr'),
  },
  'baldurs-gate-3': {
    igdbId: 119171,
    coverUrl: igdbCover('co670h'),
    bannerUrl: igdbBanner('ar3n2t'),
  },
  'dragons-dogma-2': {
    igdbId: 115060,
    coverUrl: igdbCover('co833w'),
    bannerUrl: igdbBanner('ar67fb'),
  },
  'ghost-of-tsushima': {
    igdbId: 75235,
    coverUrl: igdbCover('co2crj'),
    bannerUrl: igdbBanner('ar4u6z'),
  },
  'resident-evil-4-remake': {
    igdbId: 132181,
    coverUrl: igdbCover('co6bo0'),
    bannerUrl: igdbBanner('ar1xhu'),
  },
  'warhammer-40k-space-marine-2': {
    igdbId: 185252,
    coverUrl: igdbCover('co5vab'),
    bannerUrl: igdbBanner('ar3qn7'),
  },
  'silent-hill-2-remake': {
    igdbId: 222341,
    coverUrl: igdbCover('coavaf'),
    bannerUrl: igdbBanner('ar1ys1'),
  },
  'alan-wake-2': {
    igdbId: 185246,
    coverUrl: igdbCover('co6jar'),
    bannerUrl: igdbBanner('ar3nuh'),
  },
  'god-of-war-ragnarok': {
    igdbId: 112875,
    coverUrl: igdbCover('coba3d'),
    bannerUrl: igdbBanner('ar3tqf'),
  },
  'red-dead-redemption-2': {
    igdbId: 25076,
    coverUrl: igdbCover('co1q1f'),
    bannerUrl: igdbBanner('l0kjrldascktx2kzqhbi'),
  },
  'hogwarts-legacy': {
    igdbId: 136625,
    coverUrl: igdbCover('coaav6'),
    bannerUrl: igdbBanner('ar79n'),
  },
  'batman-arkham-collection': {
    igdbId: 112659,
    coverUrl: igdbCover('co8wgm'),
    bannerUrl: igdbBanner('ar1085'),
  },
  'final-fantasy-xvi': {
    igdbId: 31551,
    coverUrl: igdbCover('cobd9i'),
    bannerUrl: igdbBanner('ar2dl2'),
  },
  'star-wars-outlaws': {
    igdbId: 252827,
    coverUrl: igdbCover('co9nh7'),
    bannerUrl: igdbBanner('ar69b6'),
  },
  'stalker-2-heart-of-chornobyl': {
    igdbId: 101440,
    coverUrl: igdbCover('cocqoz'),
    bannerUrl: igdbBanner('ar36lb'),
  },
}

export const CURATED_GAME_REQUIREMENTS: Record<string, Omit<CuratedRequirementItem, 'id' | 'gameId'>[]> = {
  'batman-arkham-collection': [
    {
      tier: 'minimum',
      cpuLabel: 'Intel Core i5-750 or AMD Phenom II X4 965',
      gpuLabel: 'GeForce GTX 660 (2GB) or Radeon HD 7870 (2GB)',
      cpuTier: 28,
      gpuTier: 30,
      minRamGb: 6,
      minVramGb: 2,
      storageGb: 70,
      os: 'Windows 7 SP1 / Windows 8.1 / Windows 10 (64-bit)',
      directX: 'DirectX 11',
      targetResolution: '1080p',
      targetFps: 30,
    },
    {
      tier: 'recommended',
      cpuLabel: 'Intel Core i7-3770 or AMD FX-8350',
      gpuLabel: 'GeForce GTX 760 (3GB) / GTX 960 or Radeon R9 280 (3GB)',
      cpuTier: 38,
      gpuTier: 38,
      minRamGb: 8,
      minVramGb: 3,
      storageGb: 70,
      os: 'Windows 7 SP1 / Windows 8.1 / Windows 10 (64-bit)',
      directX: 'DirectX 11',
      targetResolution: '1080p',
      targetFps: 60,
    },
    {
      tier: 'ultra',
      cpuLabel: 'Intel Core i7-4790 or AMD Ryzen 5 1600',
      gpuLabel: 'GeForce GTX 980 (4GB) / GTX 1060 (6GB) or Radeon RX 580',
      cpuTier: 44,
      gpuTier: 44,
      minRamGb: 12,
      minVramGb: 4,
      storageGb: 70,
      os: 'Windows 10 / 11 (64-bit)',
      directX: 'DirectX 11',
      targetResolution: '1440p',
      targetFps: 60,
    },
  ],
}

export function getCuratedRequirementsForSlug(
  slug?: string | null,
  fallback?: any[]
): any[] {
  const key = (slug || '').trim().toLowerCase()
  const override = CURATED_GAME_REQUIREMENTS[key]
  if (!override) return Array.isArray(fallback) ? fallback : []
  return override
}

export function applyCuratedGameOverrides<T extends Record<string, any>>(serialized: T): T {
  if (!serialized || typeof serialized !== 'object') return serialized
  const key = String(serialized.slug || '').trim().toLowerCase()
  const result: Record<string, any> = { ...serialized }

  const artwork = CURATED_GAME_ARTWORK[key]
  if (artwork) {
    result.igdbId = artwork.igdbId
    result.coverUrl = artwork.coverUrl
    result.bannerUrl = artwork.bannerUrl
  } else if (typeof result.bannerUrl === 'string' && /ar4nm\.jpg|ar5w9\.jpg/i.test(result.bannerUrl)) {
    result.bannerUrl = result.coverUrl || null
  }

  const reqOverride = CURATED_GAME_REQUIREMENTS[key]
  if (reqOverride) {
    const existing = Array.isArray(result.requirements) ? result.requirements : []
    const gameId = Number(result.id || 0)
    result.requirements = reqOverride.map((item, idx) => {
      const matched = existing.find((r: any) => r?.tier === item.tier)
      return {
        ...item,
        id: Number(matched?.id || 9000 + idx),
        gameId: Number(matched?.gameId || gameId),
      }
    })
  }

  return result as T
}
