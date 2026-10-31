import IntelContribution from '#models/intel_contribution'
import type { HttpContext } from '@adonisjs/core/http'
import Game from '#models/game'
import GameCrack from '#models/game_crack'
import { igdbService } from '#services/igdb_service'
import { redisService } from '#services/redis_service'
import { gameIntelService } from '#services/game_intel_service'

export default class GamesController {
  public async index({ request, response }: HttpContext) {
    const page = request.input('page', 1)
    const limit = request.input('limit', 24)
    const genre = request.input('genre')
    const query = request.input('q')
    const status = request.input('status') // 'all', 'cracked', 'uncracked', 'drm_free'
    const sortBy = request.input('sortBy', 'rating') // 'rating', 'releaseDate', 'title'

    const cacheKey = `games:list:v4:${page}:${limit}:${genre || 'all'}:${query || ''}:${status || 'all'}:${sortBy}`
    const result = await redisService.remember(cacheKey, 60, async () => {
      const gamesQuery = Game.query()
        .preload('requirements')
        .preload('crack')

      if (genre && genre !== 'All') {
        gamesQuery.whereILike('genre', `%${genre}%`)
      }

      if (status && status !== 'all') {
        gamesQuery.whereHas('crack', (cq) => {
          cq.where('status', status)
        })
      }

      if (query) {
        gamesQuery.where((q) => {
          q.whereILike('title', `%${query}%`)
            .orWhereILike('developer', `%${query}%`)
            .orWhereILike('publisher', `%${query}%`)
        })
      }

      if (sortBy === 'releaseDate') {
        gamesQuery.orderBy('release_date', 'desc')
      } else if (sortBy === 'title') {
        gamesQuery.orderBy('title', 'asc')
      } else {
        gamesQuery.orderBy('user_rating', 'desc').orderBy('metacritic_score', 'desc')
      }

      const paginated = await gamesQuery.paginate(page, limit)
      const { meta } = paginated.toJSON()

      // NOTE: paginator.toJSON() returns raw model instances in `data`; spreading them
      // leaks Lucid internals ($attributes, etc.) and drops fields like `title`.
      // Serialize each model explicitly before decorating it.
      const data = paginated.all().map((g) => ({
        ...g.serialize(),
        intel: gameIntelService.getIntel(g.slug, g.genre),
      }))

      return { meta, data }
    })

    return response.json(result)
  }

  public async show({ params, response }: HttpContext) {
    const rawSlug = (params.slug || '').trim().replace(/\/+$/, '')
    const cacheKey = `games:slug:v4:${rawSlug}`

    const cached = await redisService.get(cacheKey)
    if (cached) {
      try {
        return response.json(JSON.parse(cached))
      } catch {
        // pass through to DB fetch
      }
    }

    let game = await Game.query()
      .where('slug', rawSlug)
      .preload('requirements')
      .preload('crack')
      .first()

    if (!game) {
      // 1. Try prefix/fuzzy match (e.g., 'cyberpunk-2077' matches 'cyberpunk-2077-phantom-liberty')
      game = await Game.query()
        .where('slug', 'like', `${rawSlug}%`)
        .preload('requirements')
        .preload('crack')
        .first()
    }

    if (!game) {
      // 2. Try matching title
      const normalizedTitle = rawSlug.replace(/-/g, ' ')
      game = await Game.query()
        .whereILike('title', `%${normalizedTitle}%`)
        .preload('requirements')
        .preload('crack')
        .first()
    }

    if (!game) {
      // 3. Try auto-syncing from IGDB live catalog
      try {
        const searchResults = await igdbService.searchGames(rawSlug.replace(/-/g, ' '), 1)
        if (searchResults && searchResults.length > 0) {
          game = await igdbService.syncGameToDatabase(searchResults[0].id)
          if (game) {
            await game.load('requirements')
            await game.load('crack')
          }
        }
      } catch (e) {
        console.warn(`[GamesController] Could not auto-sync ${rawSlug} from IGDB:`, e)
      }
    }

    if (!game) {
      return response.status(404).json({ error: 'Game not found', code: 'E_NOT_FOUND' })
    }

    // Attach crack if missing from relation but available by slug
    if (!game.crack) {
      const fallbackCrack = await GameCrack.query().where('slug', game.slug).first()
      if (fallbackCrack) {
        ;(game as any).crack = fallbackCrack
      }
    }

    const payload = game.toJSON()
    ;(payload as any).intel = await gameIntelService.getIntelWithContributions(game.slug, game.genre)

    await redisService.set(cacheKey, JSON.stringify(payload), 600)
    return response.json(payload)
  }

  public async featured({ response }: HttpContext) {
    const result = await redisService.remember('games:featured:v4', 300, async () => {
      const featuredGames = await Game.query()
        .preload('requirements')
        .preload('crack')
        .orderBy('user_rating', 'desc')
        .limit(6)

      const trending = await Game.query()
        .preload('requirements')
        .preload('crack')
        .orderBy('release_date', 'desc')
        .limit(8)

      return {
        featured: featuredGames.map((g) => ({
          ...g.serialize(),
          intel: gameIntelService.getIntel(g.slug, g.genre),
        })),
        trending: trending.map((g) => ({
          ...g.serialize(),
          intel: gameIntelService.getIntel(g.slug, g.genre),
        })),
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

    const cacheKey = `cracks:list:v2:${status || 'all'}:${search || ''}:${page}:${limit}`
    const result = await redisService.remember(cacheKey, 60, async () => {
      const query = GameCrack.query().preload('game', (gq) => {
        gq.preload('requirements')
      })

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
      const data = paginated.all().map((c) => c.serialize())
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
    const query = request.input('q')
    if (!query) {
      return response.json([])
    }

    const games = await Game.query()
      .whereILike('title', `%${query}%`)
      .orWhereILike('developer', `%${query}%`)
      .preload('crack')
      .limit(8)

    return response.json(games)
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
    const contributorName = user ? (user.displayName || user.username || user.fullName) : (request.input('contributorName') || 'Community Member')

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
    await redisService.del(`games:slug:v4:${slug}`)
    await redisService.del(`games:slug:v4:${game.slug}`)

    return response.status(201).json({
      message: `Thank you! Your contribution has been verified and added to ${game.title}.`,
      contribution: contrib.serialize(),
    })
  }
}
