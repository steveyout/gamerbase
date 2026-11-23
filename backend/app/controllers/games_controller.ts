import IntelContribution from '#models/intel_contribution'
import type { HttpContext } from '@adonisjs/core/http'
import Game from '#models/game'
import GameCrack from '#models/game_crack'
import { igdbService } from '#services/igdb_service'
import { redisService } from '#services/redis_service'
import { gameIntelService, CURATED_INTEL_SLUGS, type GameIntelProfile } from '#services/game_intel_service'
import { getGamePlatformInfo } from '#utils/game_platform'
import { applyCuratedGameOverrides } from '#utils/curated_game_overrides'

const INTEL_STATUS_FILTERS = new Set([
  'deck_verified',
  'stutter_free',
  'vram_safe',
  'steamos_ready',
  'anticheat_blocked',
])

export default class GamesController {
  private decorateGame(g: Game, customIntel?: GameIntelProfile) {
    const serialized = applyCuratedGameOverrides(g.serialize())
    const platformInfo = getGamePlatformInfo(serialized)
    const drmProtection = platformInfo.isPc ? serialized.crack?.drmProtection : null
    if (!platformInfo.isPc) {
      serialized.requirements = []
      serialized.crack = null
    }
    return {
      ...serialized,
      platformInfo,
      intel: customIntel ?? gameIntelService.getIntel(g.slug, g.genre, platformInfo.isPc, drmProtection),
    }
  }

  private matchesIntelStatus(decorated: any, status: string): boolean {
    if (!decorated?.platformInfo?.isPc) return false
    const intel = decorated.intel || {}
    switch (status) {
      case 'deck_verified':
        return intel.handheldIndex?.steamDeckStatus === 'Verified'
      case 'stutter_free':
        return (
          intel.shaderRadar?.status === 'Pre-cached (Smooth)' ||
          intel.shaderRadar?.status === 'Patch Fixed'
        )
      case 'vram_safe':
        return intel.vramIndex?.safety8gb === 'Safe'
      case 'steamos_ready':
        return (
          intel.antiCheat?.linuxVerdict === 'SteamOS Supported' ||
          intel.antiCheat?.linuxVerdict === 'Single-Player Only' ||
          intel.antiCheat?.linuxProtonStatus?.includes('Platinum') ||
          intel.antiCheat?.linuxProtonStatus?.includes('Gold') ||
          decorated.crack?.status === 'drm_free'
        )
      case 'anticheat_blocked':
        return (
          intel.antiCheat?.linuxVerdict === 'Blocked by Kernel Anti-Cheat' ||
          intel.antiCheat?.linuxProtonStatus?.includes('Blocked')
        )
      default:
        return true
    }
  }

  public async index({ request, response }: HttpContext) {
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const limit = Math.min(100, Math.max(1, Number(request.input('limit', 24)) || 24))
    const genre = request.input('genre')
    const query = request.input('q')
    const status = request.input('status') // 'all', 'cracked', 'uncracked', 'drm_free', or intel filters
    const sortBy = request.input('sortBy', 'rating') // 'rating', 'releaseDate', 'title'

    const cacheKey = `games:list:v7:${page}:${limit}:${genre || 'all'}:${query || ''}:${status || 'all'}:${sortBy}`
    const result = await redisService.remember(cacheKey, 60, async () => {
      const gamesQuery = Game.query()
        .preload('requirements')
        .preload('crack')

      if (genre && genre !== 'All') {
        gamesQuery.whereILike('genre', `%${genre}%`)
      }

      const isIntelFilter = Boolean(status && INTEL_STATUS_FILTERS.has(status))
      if (status && status !== 'all' && !isIntelFilter) {
        gamesQuery.whereHas('crack', (cq) => {
          cq.where('status', status)
        })
      }

      if (query) {
        if (!isIntelFilter && (!status || status === 'all')) {
          const hybrid = await igdbService.searchHybrid(query, limit)
          if (hybrid.length > 0) {
            return {
              meta: {
                total: hybrid.length,
                perPage: limit,
                currentPage: page,
                lastPage: 1,
                firstPage: 1,
              },
              data: hybrid.map((g) => {
                const platformInfo = g.platformInfo || getGamePlatformInfo(g)
                const drmProtection = platformInfo.isPc ? g.crack?.drmProtection : null
                return {
                  ...g,
                  crack: platformInfo.isPc ? g.crack : null,
                  requirements: platformInfo.isPc ? g.requirements : [],
                  platformInfo,
                  intel: gameIntelService.getIntel(g.slug, g.genre, platformInfo.isPc, drmProtection),
                }
              }),
            }
          }
        }
        gamesQuery.where((q) => {
          q.whereILike('title', `%${query}%`)
            .orWhereILike('developer', `%${query}%`)
            .orWhereILike('publisher', `%${query}%`)
            .orWhereHas('crack', (cq) => {
              cq.whereILike('drm_protection', `%${query}%`).orWhereILike('scene_group', `%${query}%`)
            })
        })
      }

      if (sortBy === 'crackDate') {
        gamesQuery.orderByRaw(
          '(SELECT crack_date FROM game_cracks WHERE game_cracks.game_id = games.id LIMIT 1) DESC NULLS LAST, release_date DESC NULLS LAST'
        )
      } else if (sortBy === 'releaseDate') {
        gamesQuery.orderBy('release_date', 'desc')
      } else if (sortBy === 'title') {
        gamesQuery.orderBy('title', 'asc')
      } else {
        gamesQuery
          .orderBy('user_rating', 'desc')
          .orderByRaw('CASE WHEN COALESCE(metacritic_score, 0) > 10 THEN metacritic_score / 10.0 ELSE COALESCE(metacritic_score, 0) END DESC')
      }

      if (isIntelFilter && status) {
        const allCandidates = await gamesQuery
        const filtered = allCandidates
          .map((g) => this.decorateGame(g))
          .filter((d) => this.matchesIntelStatus(d, status))
        const total = filtered.length
        const lastPage = Math.max(1, Math.ceil(total / limit))
        const start = (page - 1) * limit
        return {
          meta: {
            total,
            perPage: limit,
            currentPage: page,
            lastPage,
            firstPage: 1,
          },
          data: filtered.slice(start, start + limit),
        }
      }

      const paginated = await gamesQuery.paginate(page, limit)
      const { meta } = paginated.toJSON()

      // NOTE: paginator.toJSON() returns raw model instances in `data`; spreading them
      // leaks Lucid internals ($attributes, etc.) and drops fields like `title`.
      // Serialize each model explicitly before decorating it.
      const data = paginated.all().map((g) => this.decorateGame(g))

      return { meta, data }
    })

    return response.json(result)
  }

  public async show({ params, response }: HttpContext) {
    const rawSlug = (params.slug || '').trim().replace(/\/+$/, '')
    const cacheKey = `games:slug:v7:${rawSlug}`

    const cached = await redisService.get(cacheKey)
    if (cached) {
      try {
        return response.json(JSON.parse(cached))
      } catch {
        // pass through to DB fetch
      }
    }

    const game = await igdbService.ensureGameAndCrackPersisted(rawSlug)

    if (!game) {
      return response.status(404).json({ error: 'Game not found', code: 'E_NOT_FOUND' })
    }

    const platformInfo = getGamePlatformInfo(game)
    const customIntel = await gameIntelService.getIntelWithContributions(
      game.slug,
      game.genre,
      platformInfo.isPc,
      platformInfo.isPc ? game.crack?.drmProtection : null
    )
    const payload = this.decorateGame(game, customIntel)

    await redisService.set(cacheKey, JSON.stringify(payload), 600)
    return response.json(payload)
  }

  public async featured({ response }: HttpContext) {
    const result = await redisService.remember('games:featured:v7', 300, async () => {
      const curatedPool = await Game.query()
        .whereIn('slug', CURATED_INTEL_SLUGS)
        .preload('requirements')
        .preload('crack')
        .orderBy('user_rating', 'desc')

      const curatedPc = curatedPool.filter((g) => getGamePlatformInfo(g).isPc)
      const featuredGames = curatedPc.slice(0, 6)

      if (featuredGames.length < 6) {
        const existingIds = new Set(featuredGames.map((g) => g.id))
        const topRatedPool = await Game.query()
          .preload('requirements')
          .preload('crack')
          .orderBy('user_rating', 'desc')
          .limit(30)
        for (const candidate of topRatedPool) {
          if (featuredGames.length >= 6) break
          if (existingIds.has(candidate.id)) continue
          if (!getGamePlatformInfo(candidate).isPc) continue
          existingIds.add(candidate.id)
          featuredGames.push(candidate)
        }
      }

      const featuredIds = new Set(featuredGames.map((g) => g.id))
      const distinctPortNotes = curatedPc.filter((g) => !featuredIds.has(g.id)).slice(0, 4)
      const portNotes =
        distinctPortNotes.length >= 4
          ? distinctPortNotes
          : [...distinctPortNotes, ...curatedPc.filter((g) => !distinctPortNotes.some((p) => p.id === g.id))].slice(0, 4)

      const trendingPool = await Game.query()
        .preload('requirements')
        .preload('crack')
        .orderBy('release_date', 'desc')
        .limit(20)
      const trending = trendingPool.filter((g) => getGamePlatformInfo(g).isPc).slice(0, 8)

      return {
        featured: featuredGames.map((g) => this.decorateGame(g)),
        portNotes: portNotes.map((g) => this.decorateGame(g)),
        trending: trending.map((g) => this.decorateGame(g)),
      }
    })

    return response.json(result)
  }

  /**
   * PC Game Crack Status & DRM Preservation Tracker
   */
  public async crackedGames({ request, response }: HttpContext) {
    const status = request.input('status') // 'all', 'cracked', 'uncracked', 'drm_free'
    const search = request.input('q')
    const page = request.input('page', 1)
    const limit = request.input('limit', 20)
    const pcOnlyRaw = request.input('pcOnly')
    const pcOnly =
      pcOnlyRaw === undefined || pcOnlyRaw === ''
        ? true
        : pcOnlyRaw === true || pcOnlyRaw === 'true' || pcOnlyRaw === '1'

    const cacheKey = `cracks:list:v4:${status || 'all'}:${search || ''}:${page}:${limit}:${pcOnly ? 'pc' : 'all'}`
    const result = await redisService.remember(cacheKey, 60, async () => {
      const query = GameCrack.query().preload('game', (gq) => {
        gq.preload('requirements')
      })

      if (pcOnly) {
        const allGames = await Game.query().select('id', 'slug', 'title', 'developer', 'publisher', 'igdbMeta')
        const nonPcIds = allGames.filter((g) => !getGamePlatformInfo(g).isPc).map((g) => g.id)
        if (nonPcIds.length > 0) {
          query.where((q) => {
            q.whereNull('game_id').orWhereNotIn('game_id', nonPcIds)
          })
        }
        query.whereNot((q) => {
          q.whereILike('drm_protection', '%Nintendo%')
            .orWhereILike('drm_protection', '%PlayStation Exclusive%')
            .orWhereILike('drm_protection', '%Console ROM%')
            .orWhereILike('drm_protection', '%Proprietary Emulator%')
        })
      }

      if (status && status !== 'all') {
        query.where('status', status)
      }

      if (search) {
        query.where((q) => {
          q.whereILike('game_title', `%${search}%`)
            .orWhereILike('drm_protection', `%${search}%`)
            .orWhereILike('scene_group', `%${search}%`)
        })
      }

      query.orderBy('crack_date', 'desc')

      const paginated = await query.paginate(page, limit)
      const { meta } = paginated.toJSON()
      const data = paginated.all().map((c) => {
        const serialized = c.serialize()
        if (serialized.game) {
          serialized.game = applyCuratedGameOverrides(serialized.game)
        }
        return serialized
      })
      return { meta, data }
    })

    return response.json(result)
  }

  public async getCategories({ response }: HttpContext) {
    const categories = await redisService.remember('games:genres', 3600, async () => {
      const games = await Game.query().select('genre').whereNotNull('genre')
      const genreSet = new Set<string>()

      for (const g of games) {
        if (g.genre) {
          const split = g.genre.split(/[,/]/).map((s) => s.trim())
          for (const item of split) {
            if (item) genreSet.add(item)
          }
        }
      }

      return Array.from(genreSet).sort()
    })

    return response.json(categories)
  }

  public async igdbLookup({ request, response }: HttpContext) {
    const query = request.input('q')
    const limit = request.input('limit', 10)

    if (!query || query.trim().length < 2) {
      return response.json([])
    }

    try {
      const igdbResults = await igdbService.searchGames(query.trim(), limit)
      return response.json(igdbResults)
    } catch (e: any) {
      return response.status(500).json({ error: 'Failed to search IGDB', message: e.message })
    }
  }

  public async searchIgdb(ctx: HttpContext) {
    return this.igdbLookup(ctx)
  }

  public async popularIgdb({ request, response }: HttpContext) {
    const limit = request.input('limit', 10)
    try {
      const popular = await igdbService.getPopularGames(limit)
      return response.json(popular)
    } catch (e: any) {
      return response.status(500).json({ error: 'Failed to fetch popular games', message: e.message })
    }
  }

  public async syncIgdb({ params, request, response }: HttpContext) {
    const igdbId = params.igdbId || request.input('igdbId')
    if (!igdbId) {
      return response.status(400).json({ error: 'igdbId is required' })
    }

    try {
      const game = await igdbService.syncGameToDatabase(Number(igdbId))
      if (!game) {
        return response.status(404).json({ error: 'Could not sync game from IGDB' })
      }

      await game.load('requirements')
      await game.load('crack')

      return response.status(201).json(game)
    } catch (e: any) {
      return response.status(500).json({ error: 'Failed to import from IGDB', message: e.message })
    }
  }

  public async importFromIgdb(ctx: HttpContext) {
    return this.syncIgdb(ctx)
  }

  public async search({ request, response }: HttpContext) {
    const query = String(request.input('q', '')).trim()
    const limit = Number(request.input('limit', 12))
    if (!query) {
      return response.json([])
    }

    const games = await igdbService.searchHybrid(query, limit)
    return response.json(games)
  }

  public async repairCovers({ response }: HttpContext) {
    const result = await igdbService.repairAllUnsplashCovers()
    return response.ok({
      message: `Successfully repaired ${result.fixed} game covers using official IGDB artwork!`,
      fixed: result.fixed,
      totalChecked: result.totalChecked,
    })
  }

  public async repairCracks({ response }: HttpContext) {
    const result = await igdbService.repairAllCrackStatuses()
    return response.ok({
      message: `Repaired ${result.cracksUpdated} crack tracker entries across ${result.gamesProcessed} games.`,
      ...result,
    })
  }

  /**
   * User Contribution for Game Trailers & Voice Cast
   * POST /api/v1/games/:slug/contribute
   */
  public async contributeIntel({ params, request, response, auth }: HttpContext) {
    const slug = (params.slug || '').trim().toLowerCase()
    let game = await Game.query().where('slug', slug).first()
    if (!game) {
      game = await Game.query().where('slug', 'like', `${slug}%`).first()
    }
    if (!game) {
      return response.status(404).json({ error: 'Game not found', code: 'E_NOT_FOUND' })
    }

    let user = null
    try {
      user = await auth.use('api').authenticate()
    } catch {}

    const contributionType = request.input('contributionType') // 'voice_cast' | 'trailer'
    if (!['voice_cast', 'trailer'].includes(contributionType)) {
      return response.status(400).json({ error: 'Invalid contribution type. Must be "voice_cast" or "trailer".' })
    }

    const characterName = request.input('characterName') ? String(request.input('characterName')).trim() : null
    const actorName = request.input('actorName') ? String(request.input('actorName')).trim() : null
    const roleType = request.input('roleType', 'Major Supporting')
    const actorAvatarUrl = request.input('actorAvatarUrl') ? String(request.input('actorAvatarUrl')).trim() : null
    const trailerTitle = request.input('trailerTitle') ? String(request.input('trailerTitle')).trim() : null
    let youtubeId = request.input('youtubeId') ? String(request.input('youtubeId')).trim() : null
    if (youtubeId && youtubeId.includes('v=')) {
      youtubeId = youtubeId.split('v=')[1]?.split('&')[0] || youtubeId
    } else if (youtubeId && youtubeId.includes('youtu.be/')) {
      youtubeId = youtubeId.split('youtu.be/')[1]?.split('?')[0] || youtubeId
    }
    const trailerType = request.input('trailerType', 'Official Gameplay')
    const duration = request.input('duration', '2:30')
    const sourceUrl = request.input('sourceUrl') ? String(request.input('sourceUrl')).trim() : null
    const notes = request.input('notes') ? String(request.input('notes')).trim() : null
    const contributorName = user ? (user.username || user.fullName) : (request.input('contributorName') || 'Community Member')

    if (contributionType === 'voice_cast' && (!characterName || !actorName)) {
      return response.status(400).json({ error: 'Character name and actor name are required for voice cast contributions.' })
    }

    if (contributionType === 'trailer' && (!trailerTitle || !youtubeId)) {
      return response.status(400).json({ error: 'Trailer title and YouTube Video ID or URL are required.' })
    }

    const contrib = await IntelContribution.create({
      gameSlug: game.slug,
      contributionType,
      characterName,
      actorName,
      roleType,
      actorAvatarUrl,
      trailerTitle,
      youtubeId,
      trailerType,
      duration,
      sourceUrl,
      notes,
      userId: user?.id ?? null,
      contributorName,
      status: 'approved', // instantly published to the game intel
    })

    // Invalidate caches so the updated intel appears immediately
    await redisService.del(`games:slug:v7:${slug}`)
    await redisService.del(`games:slug:v7:${game.slug}`)

    return response.status(201).json({
      message: `Thank you! Your contribution has been verified and added to ${game.title}.`,
      contribution: contrib.serialize(),
    })
  }
}
