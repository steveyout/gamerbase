import Game from '#models/game'
import { AiIntelligenceService } from '#services/ai_intelligence_service'

// ----------------------------------------------------------------------
// Gaming & Hardware Lexicon for GamerBase Community Adherence
// ----------------------------------------------------------------------

const GAMING_HARDWARE_KEYWORDS = [
  'gpu',
  'graphics card',
  'video card',
  'cpu',
  'processor',
  'ram',
  'vram',
  'rtx',
  'gtx',
  'geforce',
  'radeon',
  'rx',
  'intel',
  'amd',
  'ryzen',
  'core i3',
  'core i5',
  'core i7',
  'core i9',
  'motherboard',
  'mobo',
  'psu',
  'power supply',
  'ssd',
  'nvme',
  'hdd',
  'cooler',
  'cooling',
  'aio',
  'liquid cooling',
  'bottleneck',
  'pc build',
  'rig',
  'pc rig',
  'battlestation',
  'overclock',
  'oc',
  'undervolt',
  'thermal',
  'tdp',
  'watt',
  'case',
  'airflow',
  'fan speed',
]

const GRAPHICS_TECH_KEYWORDS = [
  'fps',
  'framerate',
  'frame rate',
  'frametime',
  'frame time',
  '1% low',
  '0.1% low',
  'stutter',
  'stuttering',
  'lag',
  'latency',
  'input lag',
  '1080p',
  '1440p',
  '4k',
  'ultrawide',
  'refresh rate',
  '144hz',
  '165hz',
  '240hz',
  '360hz',
  'hz',
  'dlss',
  'dlss 3',
  'dlss 3.5',
  'fsr',
  'fsr 3',
  'xess',
  'frame generation',
  'ray tracing',
  'path tracing',
  'directx',
  'dx11',
  'dx12',
  'vulkan',
  'opengl',
  'unreal engine',
  'ue5',
  'ue4',
  'unity',
  'cryengine',
  'redengine',
  'shader',
  'shaders',
  'shader compilation',
  'directstorage',
  'pipeline',
  'vsync',
  'v-sync',
  'gsync',
  'g-sync',
  'freesync',
  'anti-aliasing',
  'taa',
  'msaa',
  'anisotropic',
]

const PLATFORMS_AND_ECOSYSTEM = [
  'steam',
  'valve',
  'epic games',
  'gog',
  'ubisoft',
  'ea play',
  'origin',
  'battle.net',
  'battlenet',
  'blizzard',
  'riot',
  'xbox',
  'game pass',
  'playstation',
  'ps4',
  'ps5',
  'nintendo',
  'switch',
  'steam deck',
  'rog ally',
  'legion go',
  'handheld',
  'controller',
  'gamepad',
  'mouse',
  'keyboard',
  'mechanical keyboard',
  'keycaps',
  'dpi',
  'headset',
  'gaming monitor',
  'mod',
  'mods',
  'modding',
  'nexus mods',
  'trainer',
  'reshade',
  'patch',
  'hotfix',
  'driver',
  'nvidia driver',
  'amd adrenalin',
  'geforce experience',
]

const DRM_AND_CRACK_KEYWORDS = [
  'drm',
  'denuvo',
  'crack',
  'cracked',
  'bypass',
  'repack',
  'fitgirl',
  'dodi',
  'empress',
  'scene',
  'nfo',
  'clean steam files',
  'unprotected',
  'piracy status',
  'offline activation',
  'arxan',
  'vmprotect',
  'securom',
]

const GAMEPLAY_AND_GENRES = [
  'game',
  'gamer',
  'gaming',
  'gameplay',
  'playthrough',
  'walkthrough',
  'guide',
  'tier list',
  'meta',
  'nerf',
  'buff',
  'patch notes',
  'rebalance',
  'difficulty',
  'settings',
  'graphics settings',
  'preset',
  'campaign',
  'story',
  'cutscene',
  'boss',
  'loot',
  'quest',
  'leveling',
  'speedrun',
  'glitch',
  'multiplayer',
  'singleplayer',
  'co-op',
  'pvp',
  'pve',
  'esports',
  'ranked',
  'matchmaking',
  'ping',
  'tickrate',
  'rpg',
  'fps',
  'mmo',
  'mmorpg',
  'moba',
  'battle royale',
  'roguelike',
  'souls-like',
  'soulslike',
  'metroidvania',
  'sandbox',
  'open world',
  'survival game',
]

const POPULAR_FRANCHISES = [
  'cyberpunk',
  'gta',
  'grand theft auto',
  'witcher',
  'elden ring',
  'dark souls',
  'bloodborne',
  'sekiro',
  'black myth',
  'wukong',
  'call of duty',
  'warzone',
  'counter-strike',
  'cs2',
  'csgo',
  'valorant',
  'apex legends',
  'overwatch',
  'fortnite',
  'minecraft',
  'roblox',
  'baldurs gate',
  'starfield',
  'fallout',
  'skyrim',
  'elder scrolls',
  'red dead',
  'rdr2',
  'assassins creed',
  'far cry',
  'resident evil',
  'silent hill',
  'monster hunter',
  'diablo',
  'path of exile',
  'destiny',
  'halo',
  'forza',
  'gran turismo',
  'fifa',
  'ea fc',
  'nba 2k',
  'league of legends',
  'dota',
  'smite',
  'rocket league',
  'helldivers',
  'space marine',
  'stalker',
  'doom',
  'wolfenstein',
  'half-life',
  'portal',
  'god of war',
  'spider-man',
  'horizon',
  'ghost of tsushima',
  'the last of us',
  'zelda',
  'mario',
  'pokemon',
]

// Blacklisted Off-Topic Spam & Scam Patterns
const NON_GAMING_BLACK_PATTERNS = [
  /\b(casino|crypto casino|slot machine|slots online|online roulette|poker tournament|sports betting|betting odds|stake\.com|roobet|deposit bonus)\b/i,
  /\b(crypto presale|token presale|buy token|crypto signals|forex trading|binary options|passive income guaranteed|payday loan|debt consolidation|credit repair)\b/i,
  /\b(essay writing service|write my essay|dissertation help|term paper writer|academic homework)\b/i,
  /\b(viagra|cialis|weight loss pill|diet pill|pharmacy online)\b/i,
  /\b(adult dating|escort service|hookup tonight|sugar daddy|cam girls)\b/i,
]

export class GamingModerationService {
  /**
   * Synchronous lexical scan for gaming & hardware terms.
   */
  public static evaluatePostLexical(
    title: string,
    content: string
  ): { isValid: boolean; matchedTopics: string[]; blockedReason?: string } {
    const combinedText = `${title || ''} ${content || ''}`.toLowerCase()

    for (const pattern of NON_GAMING_BLACK_PATTERNS) {
      if (pattern.test(combinedText)) {
        return {
          isValid: false,
          matchedTopics: [],
          blockedReason:
            'Submission detected non-gaming commercial spam, gambling, or prohibited off-topic content. GamerBase is strictly dedicated to gaming and hardware topics.',
        }
      }
    }

    const matched: string[] = []
    const allKeywordLists = [
      ...GAMING_HARDWARE_KEYWORDS,
      ...GRAPHICS_TECH_KEYWORDS,
      ...PLATFORMS_AND_ECOSYSTEM,
      ...DRM_AND_CRACK_KEYWORDS,
      ...GAMEPLAY_AND_GENRES,
      ...POPULAR_FRANCHISES,
    ]

    for (const keyword of allKeywordLists) {
      const regex = new RegExp(`\\b${keyword.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i')
      if (regex.test(combinedText)) {
        matched.push(keyword)
      }
    }

    return {
      isValid: matched.length > 0,
      matchedTopics: matched,
    }
  }

  /**
   * Evaluates title and content with AI + Catalog matching to ensure EVERY post submission
   * is genuinely game/hardware-based (even when submitted inside an existing board).
   */
  public static async validateGamingAdherence(
    title: string,
    content: string,
    _boardSlug?: string,
    gameId?: number | null
  ): Promise<{
    isValid: boolean
    reason?: string
    matchedTopics?: string[]
    confidenceScore?: number
    aiProvider?: string
    suggestedRewrite?: { title: string; content: string }
  }> {
    const combinedText = `${title || ''} ${content || ''}`.toLowerCase()

    // 1. Check prohibited non-gaming spam patterns first
    for (const pattern of NON_GAMING_BLACK_PATTERNS) {
      if (pattern.test(combinedText)) {
        return {
          isValid: false,
          confidenceScore: 0,
          aiProvider: 'gamerbase-ai-guardrail',
          reason:
            'Submission detected non-gaming commercial spam, gambling, or prohibited off-topic content. GamerBase is strictly dedicated to gaming and hardware topics.',
        }
      }
    }

    // 2. Check if title or content mentions any known game title in the GamerBase database
    let matchedCatalogGame: Game | null = null
    if (gameId) {
      matchedCatalogGame = await Game.find(gameId)
    }
    if (!matchedCatalogGame) {
      const words = `${title} ${content}`
        .split(/\s+/)
        .map((w) => w.replace(/[^a-zA-Z0-9]/g, ''))
        .filter((w) => w.length >= 4)
      for (const word of words.slice(0, 6)) {
        const found = await Game.query().whereILike('title', `%${word}%`).first()
        if (found) {
          matchedCatalogGame = found
          break
        }
      }
    }

    // 3. Run AI Gaming Relevance Evaluation (NOTE: we never bypass because of _boardSlug!)
    const aiEval = await AiIntelligenceService.evaluatePostGamingRelevance(
      title,
      content,
      matchedCatalogGame ? matchedCatalogGame.id : gameId
    )

    if (matchedCatalogGame && aiEval.detectedOffTopicSignals.length === 0) {
      const topics = Array.from(
        new Set([`Game: ${matchedCatalogGame.title}`, ...(aiEval.matchedTopics || [])])
      )
      return {
        isValid: true,
        matchedTopics: topics.slice(0, 8),
        confidenceScore: Math.max(85, aiEval.confidenceScore),
        aiProvider: aiEval.provider,
        suggestedRewrite: aiEval.suggestedRewrite,
      }
    }

    return {
      isValid: aiEval.isValid,
      reason: aiEval.reason,
      matchedTopics: aiEval.matchedTopics,
      confidenceScore: aiEval.confidenceScore,
      aiProvider: aiEval.provider,
      suggestedRewrite: aiEval.suggestedRewrite,
    }
  }
}
