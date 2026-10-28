import type { HttpContext } from '@adonisjs/core/http'
import Game from '#models/game'
import { igdbService } from '#services/igdb_service'

export default class GamesController {
  public async index({ request, response }: HttpContext) {
    const page = request.input('page', 1)
    const limit = request.input('limit', 20)
    const genre = request.input('genre')
    const query = request.input('q')
    const sortBy = request.input('sortBy', 'rating') // 'rating', 'releaseDate', 'title'

    const gamesQuery = Game.query().preload('requirements')

    if (genre && genre !== 'All') {
      gamesQuery.whereILike('genre', `%${genre}%`)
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

    const games = await gamesQuery.paginate(page, limit)
    return response.json(games)
  }

  public async show({ params, response }: HttpContext) {
    const game = await Game.query()
      .where('slug', params.slug)
      .preload('requirements')
      .first()

    if (!game) {
      return response.status(404).json({ error: 'Game not found', code: 'E_NOT_FOUND' })
    }

    return response.json(game)
  }

  public async featured({ response }: HttpContext) {
    const featuredGames = await Game.query()
      .preload('requirements')
      .orderBy('user_rating', 'desc')
      .limit(6)

    const trending = await Game.query()
      .preload('requirements')
      .orderBy('release_date', 'desc')
      .limit(8)

    return response.json({
      featured: featuredGames,
      trending,
    })
  }

  /**
   * PC Game Crack Status & DRM Preservation Tracker
   */
  public async crackedGames({ request, response }: HttpContext) {
    const statusFilter = request.input('status') // 'all', 'cracked', 'uncracked', 'drm_free'
    const search = request.input('q', '').toLowerCase()

    const crackCatalog = [
      {
        id: 1,
        title: 'Cyberpunk 2077: Phantom Liberty',
        slug: 'cyberpunk-2077',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2m37.jpg',
        drm: 'DRM-Free / GOG',
        status: 'DRM-Free',
        sceneGroup: 'GOG',
        crackDate: '2023-09-26',
        daysUntilCrack: 0,
        releaseDate: '2023-09-26',
        performanceImpact: 'None (Zero CPU/memory virtualization overhead)',
        notes: 'Native DRM-free build available on GOG. Optimal frametime pacing.',
      },
      {
        id: 2,
        title: 'Elden Ring: Shadow of the Erdtree',
        slug: 'elden-ring',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co4jni.jpg',
        drm: 'Steamworks + Easy Anti-Cheat',
        status: 'Cracked',
        sceneGroup: 'RUNE',
        crackDate: '2024-06-21',
        daysUntilCrack: 0,
        releaseDate: '2024-06-21',
        performanceImpact: 'Minor EAC background thread polling',
        notes: 'Day 0 release crack. Offline EAC bypass included.',
      },
      {
        id: 3,
        title: 'Black Myth: Wukong',
        slug: 'black-myth-wukong',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co890v.jpg',
        drm: 'Denuvo v18 + VMProtect',
        status: 'Uncracked',
        sceneGroup: 'None',
        crackDate: null,
        daysUntilCrack: null,
        releaseDate: '2024-08-20',
        performanceImpact: 'High CPU instruction virtualization overhead',
        notes: 'Protected by latest Denuvo anti-tamper. No active scene group cracking Denuvo.',
      },
      {
        id: 4,
        title: 'Resident Evil 4 Remake',
        slug: 'resident-evil-4-remake',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co5q0u.jpg',
        drm: 'Denuvo v17 + Capcom Anti-Tamper',
        status: 'Cracked',
        sceneGroup: 'EMPRESS',
        crackDate: '2023-05-14',
        daysUntilCrack: 51,
        releaseDate: '2023-03-24',
        performanceImpact: 'Capcom removed Denuvo in subsequent patch (+8% 1% lows)',
        notes: 'Cracked by EMPRESS. Later official Capcom update removed Denuvo entirely.',
      },
      {
        id: 5,
        title: "Baldur's Gate 3",
        slug: 'baldurs-gate-3',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co670h.jpg',
        drm: 'DRM-Free / Steamworks',
        status: 'DRM-Free',
        sceneGroup: 'RUNE',
        crackDate: '2023-08-03',
        daysUntilCrack: 0,
        releaseDate: '2023-08-03',
        performanceImpact: 'None',
        notes: 'Larian Studios official DRM-free release. Zero tamper overhead.',
      },
      {
        id: 6,
        title: "Dragon's Dogma 2",
        slug: 'dragons-dogma-2',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co6s8k.jpg',
        drm: 'Denuvo v18 + VMProtect',
        status: 'Uncracked',
        sceneGroup: 'None',
        crackDate: null,
        daysUntilCrack: null,
        releaseDate: '2024-03-22',
        performanceImpact: 'Severe CPU bottlenecking in dense NPC settlements',
        notes: 'Uncracked. Heavy CPU load attributed to NPC logic and DRM verification cycles.',
      },
      {
        id: 7,
        title: 'Ghost of Tsushima: Director\'s Cut',
        slug: 'ghost-of-tsushima',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co215n.jpg',
        drm: 'PlayStation PC SDK / Steam DRM',
        status: 'Cracked',
        sceneGroup: 'RUNE',
        crackDate: '2024-05-16',
        daysUntilCrack: 0,
        releaseDate: '2024-05-16',
        performanceImpact: 'Negligible',
        notes: 'Day 0 crack. PSN account requirement bypassed for single-player campaign.',
      },
      {
        id: 8,
        title: 'Hogwarts Legacy',
        slug: 'hogwarts-legacy',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co5v2z.jpg',
        drm: 'Denuvo v17',
        status: 'Cracked',
        sceneGroup: 'EMPRESS',
        crackDate: '2023-02-23',
        daysUntilCrack: 13,
        releaseDate: '2023-02-10',
        performanceImpact: 'Denuvo hooks CPU trigger functions during spellcasting',
        notes: 'Cracked in 13 days by EMPRESS.',
      },
    ]

    let filtered = crackCatalog

    if (statusFilter && statusFilter !== 'all') {
      filtered = filtered.filter(
        (g) => g.status.toLowerCase().replace(/[^a-z]/g, '') === statusFilter.toLowerCase().replace(/[^a-z]/g, '')
      )
    }

    if (search) {
      filtered = filtered.filter(
        (g) =>
          g.title.toLowerCase().includes(search) ||
          g.drm.toLowerCase().includes(search) ||
          g.sceneGroup.toLowerCase().includes(search)
      )
    }

    return response.json({
      total: filtered.length,
      data: filtered,
    })
  }

  /**
   * Search IGDB live catalog
   */
  public async searchIgdb({ request, response }: HttpContext) {
    const query = request.input('q', '')
    const limit = Math.min(Number(request.input('limit', 10)), 30)

    if (!query || query.trim().length === 0) {
      const popular = await igdbService.getPopularGames(limit)
      return response.json({ results: popular })
    }

    const results = await igdbService.searchGames(query.trim(), limit)
    return response.json({ results })
  }

  /**
   * Sync / Import a game from IGDB into the local MySQL database
   */
  public async syncIgdb({ params, response }: HttpContext) {
    const igdbId = Number(params.igdbId)

    if (!igdbId || isNaN(igdbId)) {
      return response.status(400).json({ error: 'Invalid IGDB ID provided' })
    }

    try {
      const syncedGame = await igdbService.syncGameToDatabase(igdbId)
      return response.json({
        message: 'Game synchronized successfully from IGDB',
        game: syncedGame,
      })
    } catch (err: any) {
      return response.status(500).json({
        error: 'Failed to synchronize game from IGDB',
        details: err.message,
      })
    }
  }

  /**
   * Get popular games from IGDB
   */
  public async popularIgdb({ request, response }: HttpContext) {
    const limit = Math.min(Number(request.input('limit', 12)), 24)
    const games = await igdbService.getPopularGames(limit)
    return response.json({ results: games })
  }
}
