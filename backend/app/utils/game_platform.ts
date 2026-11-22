export interface GamePlatformInfo {
  isPc: boolean
  isConsoleExclusive: boolean
  isNintendo: boolean
  isPlayStation: boolean
  isXbox: boolean
  platforms: string[]
  primaryPlatform: string
  platformLabel: string
}

const PC_PLATFORM_RE = /^(pc|pc \(microsoft windows\)|microsoft windows|windows|linux|mac|macos)$/i
const PC_SUBSTR_RE = /\b(microsoft windows|windows|linux|macos)\b|^pc\b|\(microsoft windows\)/i
const PC_EXCLUDE_RE = /\bpc engine\b|\bpocketstation\b/i

const NINTENDO_PLATFORM_RE =
  /\b(nintendo|switch|wii|gamecube|n64|snes|super nintendo|super famicom|\bnes\b|famicom|game boy|gba|nds|3ds|virtual boy)\b/i
const PLAYSTATION_PLATFORM_RE = /\b(playstation|ps[1-5]|psp|ps vita|vita)\b/i
const XBOX_PLATFORM_RE = /\b(xbox|xsx|xb1|x360)\b/i

const NINTENDO_EXCLUSIVE_SLUG_RE =
  /^(the-legend-of-zelda|zelda-|super-mario|paper-mario|mario-kart|mario-party|mario-tennis|mario-golf|super-smash-bros|super-metroid|metroid-prime|metroid-dread|metroid-fusion|pokemon-|kirby|splatoon|xenoblade|fire-emblem|animal-crossing|luigis-mansion|donkey-kong|star-fox|f-zero|earthbound|pikmin|yoshi)/i
const PLAYSTATION_EXCLUSIVE_SLUG_RE =
  /^(bloodborne|demons-souls|astro-bot|gran-turismo|infamous-|shadow-of-the-colossus|gravity-rush|killzone|wipeout)/i

const CONSOLE_DRM_OR_NOTE_RE =
  /\b(nintendo switch|proprietary emulator|console rom|unreleased on pc|not natively released on pc|playstation(?:\s*[1-5])?\s*exclusive|ps[1-5]\s*exclusive|xbox exclusive)\b/i

const NINTENDO_COMPANY_RE =
  /\b(nintendo|hal laboratory|intelligent systems|retro studios|monolith soft|game freak|sora ltd)\b/i

export function extractPlatformNames(game: any): string[] {
  const raw =
    game?.igdbMeta?.platforms ??
    game?.igdb_meta?.platforms ??
    game?.platforms ??
    []

  if (!Array.isArray(raw)) return []

  return raw
    .map((p: any) => {
      if (typeof p === 'string') return p.trim()
      if (p && typeof p === 'object') return String(p.name || p.abbreviation || '').trim()
      return ''
    })
    .filter(Boolean)
}

function inferNintendoPlatformLabel(slug: string, title: string): string {
  const text = `${slug} ${title}`.toLowerCase()
  if (/(tears-of-the-kingdom|breath-of-the-wild|switch|metroid-prime-remastered|xenoblade-3|splatoon-3)/.test(text)) {
    return 'Nintendo Switch'
  }
  if (/(super-metroid|a-link-to-the-past|super-mario-world|yoshis-island|all-stars|earthbound)/.test(text)) {
    return 'Super Nintendo (SNES)'
  }
  if (/(melee|thousand-year-door|metroid-prime|wind-waker|sunshine)/.test(text)) {
    return 'Nintendo GameCube'
  }
  if (/(galaxy|twilight-princess|skyward-sword|brawl)/.test(text)) {
    return 'Nintendo Wii'
  }
  if (/(ocarina-of-time|majoras-mask|mario-64|star-fox-64)/.test(text)) {
    return 'Nintendo 64'
  }
  return 'Nintendo Console'
}

export function getGamePlatformInfo(game: any): GamePlatformInfo {
  const platforms = extractPlatformNames(game)
  const slug = String(game?.slug || '').toLowerCase()
  const title = String(game?.title || game?.name || '').trim()
  const drmText = `${game?.crack?.drmProtection || ''} ${game?.crack?.notes || ''}`
  const companyText = `${game?.developer || ''} ${game?.publisher || ''}`

  if (platforms.length > 0) {
    const isPc = platforms.some((p) => {
      if (PC_EXCLUDE_RE.test(p)) return false
      return PC_PLATFORM_RE.test(p) || PC_SUBSTR_RE.test(p)
    })
    const isNintendo = platforms.some((p) => NINTENDO_PLATFORM_RE.test(p))
    const isPlayStation = platforms.some((p) => PLAYSTATION_PLATFORM_RE.test(p))
    const isXbox = platforms.some((p) => XBOX_PLATFORM_RE.test(p))
    const isConsoleExclusive = !isPc
    const primaryPlatform = isPc ? 'PC (Windows)' : platforms[0]
    const platformLabel = isPc
      ? platforms.length > 1
        ? `PC + ${platforms.filter((p) => !PC_PLATFORM_RE.test(p) && !PC_SUBSTR_RE.test(p)).slice(0, 2).join(', ') || 'Multiplatform'}`
        : 'PC (Windows)'
      : platforms.slice(0, 2).join(' / ')

    return {
      isPc,
      isConsoleExclusive,
      isNintendo,
      isPlayStation,
      isXbox,
      platforms,
      primaryPlatform,
      platformLabel,
    }
  }

  // Fallback inference only when igdbMeta.platforms is not yet populated
  const isNintendoByTitle =
    NINTENDO_EXCLUSIVE_SLUG_RE.test(slug) ||
    NINTENDO_COMPANY_RE.test(companyText) ||
    /\bnintendo\b/i.test(drmText)

  const isPlayStationByTitle =
    PLAYSTATION_EXCLUSIVE_SLUG_RE.test(slug) ||
    /\bplaystation exclusive\b/i.test(drmText)

  if (isNintendoByTitle || isPlayStationByTitle || CONSOLE_DRM_OR_NOTE_RE.test(drmText)) {
    const inferredLabel = isNintendoByTitle
      ? inferNintendoPlatformLabel(slug, title)
      : isPlayStationByTitle
        ? 'PlayStation 4 / PlayStation 5'
        : 'Console Exclusive'

    return {
      isPc: false,
      isConsoleExclusive: true,
      isNintendo: isNintendoByTitle,
      isPlayStation: isPlayStationByTitle,
      isXbox: false,
      platforms: [inferredLabel],
      primaryPlatform: inferredLabel,
      platformLabel: inferredLabel,
    }
  }

  return {
    isPc: true,
    isConsoleExclusive: false,
    isNintendo: false,
    isPlayStation: false,
    isXbox: false,
    platforms: ['PC (Windows)'],
    primaryPlatform: 'PC (Windows)',
    platformLabel: 'PC (Windows)',
  }
}

export function isSyntheticPlaceholderReq(req: any): boolean {
  if (!req) return false
  const cpu = String(req.cpuLabel || '').trim()
  const gpu = String(req.gpuLabel || '').trim()
  const tier = String(req.tier || '').trim().toLowerCase()
  if (tier === 'minimum' && cpu === 'Intel Core i5-4460 / AMD FX-6300' && gpu === 'NVIDIA GeForce GTX 960 (4GB)') {
    return true
  }
  if (tier === 'recommended' && cpu === 'Intel Core i7-8700K / AMD Ryzen 5 3600' && gpu === 'NVIDIA GeForce RTX 2060 (6GB)') {
    return true
  }
  if (tier === 'ultra' && cpu === 'Intel Core i9-12900K / AMD Ryzen 7 5800X3D' && gpu === 'NVIDIA GeForce RTX 4070 / RX 7800 XT (12GB)') {
    return true
  }
  return false
}
