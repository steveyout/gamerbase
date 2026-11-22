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

export interface DrmBadgeInfo {
  status: 'drm_free' | 'denuvo' | 'restricted' | 'standard' | 'unknown'
  label: string
  shortLabel: string
  color: 'success' | 'warning' | 'info' | 'default'
}

export interface CrackBadgeInfo {
  status: 'cracked' | 'uncracked' | 'drm_free' | 'unreleased' | 'unknown'
  label: string
  shortLabel: string
  color: 'success' | 'error' | 'info' | 'warning' | 'default'
  sceneGroup: string | null
  drmProtection: string
  daysToCrack: number | null
  daysProtected: number | null
  protectionWindowLabel: string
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
  return 'Nintendo Console'
}

export function getGamePlatformInfo(game: any): GamePlatformInfo {
  if (game?.platformInfo && typeof game.platformInfo.isPc === 'boolean') {
    return game.platformInfo as GamePlatformInfo
  }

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
    const consolePeers = platforms.filter((p) => !PC_PLATFORM_RE.test(p) && !PC_SUBSTR_RE.test(p))
    const platformLabel = isPc
      ? consolePeers.length > 0
        ? `PC + ${consolePeers.slice(0, 2).join(', ')}`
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

  const isNintendoByTitle =
    NINTENDO_EXCLUSIVE_SLUG_RE.test(slug) ||
    NINTENDO_COMPANY_RE.test(companyText) ||
    /\bnintendo\b/i.test(drmText)

  const isPlayStationByTitle =
    PLAYSTATION_EXCLUSIVE_SLUG_RE.test(slug) ||
    /\bplaystation exclusive\b/i.test(drmText)

  if (isNintendoByTitle || isPlayStationByTitle || CONSOLE_DRM_OR_NOTE_RE.test(drmText)) {
    const inferred = isNintendoByTitle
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
      platforms: [inferred],
      primaryPlatform: inferred,
      platformLabel: inferred,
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

/**
 * Normalizes DB metacriticScore (stored on a 0-10 scale like 9.6, or 0-100 like 96)
 * into an integer 0-100 Metascore. Returns null if absent/invalid.
 */
export function formatMetascore(score: unknown): number | null {
  const num = Number(score)
  if (!Number.isFinite(num) || num <= 0) return null
  if (num <= 10) return Math.round(num * 10)
  return Math.min(100, Math.round(num))
}

/**
 * Normalizes DB userRating (stored on a 0-10 scale like 9.6 or 10.0) into
 * display metrics on a 10-point scale plus 5-star equivalent for MUI Rating.
 */
export function formatUserRating10(score: unknown): {
  value10: number | null
  stars5: number
  label: string
} {
  const num = Number(score)
  if (!Number.isFinite(num) || num <= 0) {
    return { value10: null, stars5: 0, label: 'Unrated' }
  }
  const normalized = num > 10 ? Math.min(10, num / 10) : num
  const rounded = Math.round(normalized * 10) / 10
  return {
    value10: rounded,
    stars5: Math.min(5, Math.max(0, rounded / 2)),
    label: `${rounded.toFixed(1)}/10`,
  }
}

/**
 * Derives a compliant technical DRM protection badge for PC releases
 * without defaulting missing records to "DRM-Free".
 */
export function formatDrmBadge(record: any): DrmBadgeInfo {
  if (!record || (!record.status && !record.drmProtection)) {
    return {
      status: 'unknown',
      label: 'DRM Audit Pending',
      shortLabel: 'DRM Pending',
      color: 'default',
    }
  }

  const drm = String(record.drmProtection || '').trim()
  const status = String(record.status || '').toLowerCase()

  if (status === 'drm_free' || /drm[- ]?free|\bnone\b|\bgog\b/i.test(drm)) {
    return {
      status: 'drm_free',
      label: 'DRM-Free (No Activation)',
      shortLabel: 'DRM-Free',
      color: 'info',
    }
  }

  if (/denuvo/i.test(drm)) {
    return {
      status: 'denuvo',
      label: 'Denuvo Anti-Tamper',
      shortLabel: 'Denuvo DRM',
      color: 'warning',
    }
  }

  if (status === 'uncracked' && drm && !/pending|monitor|unknown/i.test(drm)) {
    return {
      status: 'restricted',
      label: drm,
      shortLabel: drm.length > 22 ? 'Anti-Tamper DRM' : drm,
      color: 'warning',
    }
  }

  const cleanDrm = drm && !/pending|monitor|unknown/i.test(drm) ? drm : 'Standard Store DRM'
  return {
    status: 'standard',
    label: cleanDrm,
    shortLabel: 'Store DRM',
    color: 'success',
  }
}

const FAKE_SCENE_GROUP_RE = /^(denuvowo|artifact|none|n\/a|unknown|pending)$/i

function parseValidDate(value: unknown): Date | null {
  if (!value) return null
  const dt = value instanceof Date ? value : new Date(String(value))
  return Number.isNaN(dt.getTime()) ? null : dt
}

function parseDaysLabel(rawDays: unknown): number | null {
  if (rawDays === null || rawDays === undefined || rawDays === '') return null
  if (typeof rawDays === 'number' && Number.isFinite(rawDays)) return Math.max(0, Math.round(rawDays))
  const str = String(rawDays).trim()
  if (/^day\s*0$/i.test(str)) return 0
  const m = str.match(/(\d+)/)
  if (m) return Math.max(0, Number(m[1]))
  return null
}

/**
 * Computes rich, accurate crack status & protection-window badge metadata for PC releases.
 */
export function formatCrackBadge(record: any, releaseDate?: string | Date | null): CrackBadgeInfo {
  if (!record || (!record.status && !record.drmProtection)) {
    return {
      status: 'unknown',
      label: 'Audit Pending',
      shortLabel: 'Pending',
      color: 'default',
      sceneGroup: null,
      drmProtection: 'Pending Audit',
      daysToCrack: null,
      daysProtected: null,
      protectionWindowLabel: 'Pending',
    }
  }

  const rawStatus = String(record.status || '').trim().toLowerCase()
  const drmProtection = String(record.drmProtection || 'Steam DRM').trim() || 'Steam DRM'
  const rawGroup = String(record.sceneGroup || '').trim()
  const cleanGroup = rawGroup && !FAKE_SCENE_GROUP_RE.test(rawGroup) ? rawGroup : null

  const relDate = parseValidDate(releaseDate ?? record.releaseDate ?? record.game?.releaseDate)
  const crackDate = parseValidDate(record.crackDate)
  const isFutureRelease = Boolean(relDate && relDate.getTime() > Date.now() + 86400000)

  if (
    rawStatus === 'unreleased' ||
    (rawStatus === 'uncracked' && (/unreleased|pre[- ]?launch/i.test(drmProtection) || isFutureRelease))
  ) {
    return {
      status: 'unreleased',
      label: 'Unreleased / Pre-Launch',
      shortLabel: 'Unreleased',
      color: 'warning',
      sceneGroup: null,
      drmProtection: /unreleased|pre[- ]?launch/i.test(drmProtection) ? drmProtection : 'Unreleased / Pre-Launch',
      daysToCrack: null,
      daysProtected: null,
      protectionWindowLabel: 'Pre-Launch',
    }
  }

  const hasActiveDenuvo = /denuvo/i.test(drmProtection) && !/removed|patched out/i.test(drmProtection)
  const resolvedStatus: 'cracked' | 'uncracked' | 'drm_free' =
    rawStatus === 'drm_free' || /drm[- ]?free|\bgog\b/i.test(drmProtection)
      ? 'drm_free'
      : rawStatus === 'uncracked' || (hasActiveDenuvo && !cleanGroup)
        ? 'uncracked'
        : rawStatus === 'cracked'
          ? 'cracked'
          : 'uncracked'

  if (resolvedStatus === 'drm_free') {
    const parsedDays = parseDaysLabel(record.daysUntilCrack)
    const diffDays =
      parsedDays !== null
        ? parsedDays
        : relDate && crackDate
          ? Math.max(0, Math.round((crackDate.getTime() - relDate.getTime()) / 86400000))
          : 0
    return {
      status: 'drm_free',
      label: 'DRM-Free (Preserved)',
      shortLabel: 'DRM-Free',
      color: 'info',
      sceneGroup: cleanGroup || 'GOG / Native',
      drmProtection,
      daysToCrack: diffDays,
      daysProtected: null,
      protectionWindowLabel: diffDays === 0 ? 'Day-1 (0d)' : diffDays === 1 ? '1d' : `${diffDays}d`,
    }
  }

  if (resolvedStatus === 'cracked') {
    const parsedDays = parseDaysLabel(record.daysUntilCrack)
    const diffDays =
      parsedDays !== null
        ? parsedDays
        : relDate && crackDate
          ? Math.max(0, Math.round((crackDate.getTime() - relDate.getTime()) / 86400000))
          : null
    return {
      status: 'cracked',
      label: cleanGroup ? `Cracked (${cleanGroup})` : 'Cracked & Bypassed',
      shortLabel: 'Cracked',
      color: 'success',
      sceneGroup: cleanGroup,
      drmProtection,
      daysToCrack: diffDays,
      daysProtected: null,
      protectionWindowLabel:
        diffDays !== null ? (diffDays === 0 ? 'Day-1 (0d)' : diffDays === 1 ? '1 Day' : `${diffDays} Days`) : 'Bypassed',
    }
  }

  const daysProtected =
    relDate && relDate.getTime() <= Date.now()
      ? Math.max(1, Math.floor((Date.now() - relDate.getTime()) / 86400000))
      : null

  return {
    status: 'uncracked',
    label: /denuvo/i.test(drmProtection) ? 'Uncracked (Denuvo)' : 'Uncracked (Active DRM)',
    shortLabel: 'Uncracked',
    color: 'error',
    sceneGroup: null,
    drmProtection,
    daysToCrack: null,
    daysProtected,
    protectionWindowLabel: daysProtected !== null ? `Protected ${daysProtected}d` : 'Unbroken',
  }
}
