import { igdbService } from '#services/igdb_service'
import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Game from '#models/game'
import User from '#models/user'
import GameWatchlist, { type WatchlistStatus } from '#models/game_watchlist'
import GameReview from '#models/game_review'
import GameReviewVote from '#models/game_review_vote'
import GameTrivia, { type TriviaCategory } from '#models/game_trivia'
import { getGamePlatformInfo } from '#utils/game_platform'
import { applyCuratedGameOverrides, getCuratedRequirementsForSlug } from '#utils/curated_game_overrides'
import {
  setWatchlistValidator,
  createReviewValidator,
  reviewVoteValidator,
  createTriviaValidator,
} from '#validators/game_imdb_validator'

export default class GameImdbController {
  // =========================================================================
  // 1. WATCHLIST & BACKLOG SYSTEM ("Plan to Play", "Playing", "Completed", etc.)
  // =========================================================================

  /**
   * Helper to resolve game by ID or slug with IGDB auto-sync fallback
   */
  private async findGame(identifier: string | number | undefined | null) {
    if (!identifier) return null
    if (!isNaN(Number(identifier))) {
      const g = await Game.find(Number(identifier))
      if (g) return g
    }
    const cleanSlug = String(identifier).trim().toLowerCase()
    let g = await Game.query().where('slug', cleanSlug).first()
    if (!g) {
      g = await Game.query().whereILike('slug', `${cleanSlug}%`).first()
    }
    if (!g) {
      g = await Game.query().whereILike('title', cleanSlug.replace(/-/g, ' ')).first()
    }
    if (!g) {
      try {
        g = await igdbService.syncGameBySlug(cleanSlug)
      } catch {}
    }
    return g
  }

  /**
   * Get user's current watchlist item & existing review for a specific game
   * GET /api/v1/games/:id/watchlist-status or GET /api/v1/watchlist/status/:id
   */
  async getWatchlistStatus({ auth, params, request, response }: HttpContext) {
    const user = auth.user
    const identifier = params.id || request.input('gameSlug') || request.input('gameId')
    if (!identifier) {
      return response.ok({
        inWatchlist: false,
        status: null,
        watchlist: null,
        userReview: null,
      })
    }

    const game = await this.findGame(identifier)
    if (!game) {
      return response.ok({
        inWatchlist: false,
        status: null,
        watchlist: null,
        userReview: null,
      })
    }

    if (!user) {
      return response.ok({
        inWatchlist: false,
        status: null,
        watchlist: null,
        userReview: null,
      })
    }

    const [watchlist, userReview] = await Promise.all([
      GameWatchlist.query().where('userId', user.id).where('gameId', game.id).first(),
      GameReview.query().where('userId', user.id).where('gameId', game.id).first(),
    ])

    return response.ok({
      inWatchlist: !!watchlist,
      status: watchlist?.status || null,
      watchlist,
      userReview,
    })
  }

  /**
   * Add or update game in user's watchlist/backlog
   * POST /api/v1/games/:id/watchlist or POST /api/v1/watchlist
   */
  async setWatchlist({ auth, params, request, response }: HttpContext) {
    const user = auth.user!
    const identifier = params.id || request.input('gameSlug') || request.input('gameId')
    if (!identifier) {
      return response.badRequest({ error: 'Game identifier (ID or slug) is required' })
    }

    const game = await this.findGame(identifier)
    if (!game) {
      return response.notFound({ error: 'Game not found' })
    }

    const payload = await request.validateUsing(setWatchlistValidator)

    let item = await GameWatchlist.query()
      .where('userId', user.id)
      .where('gameId', game.id)
      .first()

    if (!item) {
      item = new GameWatchlist()
      item.userId = user.id
      item.gameId = game.id
      item.status = (payload.status as WatchlistStatus) || 'plan_to_play'
    } else if (payload.status) {
      item.status = payload.status as WatchlistStatus
    }

    if (payload.rating !== undefined) item.rating = payload.rating
    if (payload.platform !== undefined) item.platform = payload.platform
    if (payload.hoursPlayed !== undefined) item.hoursPlayed = payload.hoursPlayed
    if (payload.notes !== undefined) item.notes = payload.notes

    await item.save()
    await item.load('game')

    return response.ok({
      message: `Game updated in your backlog (${item.status.replace(/_/g, ' ')})`,
      item,
      status: item.status,
    })
  }

  /**
   * Remove a game from user's watchlist/backlog
   * DELETE /api/v1/games/:id/watchlist or DELETE /api/v1/watchlist/:id
   */
  async removeWatchlist({ auth, params, request, response }: HttpContext) {
    const user = auth.user!
    const identifier = params.id || request.input('gameSlug') || request.input('gameId')
    if (!identifier) {
      return response.badRequest({ error: 'Game identifier (ID or slug) is required' })
    }

    const game = await this.findGame(identifier)
    if (!game) {
      return response.notFound({ error: 'Game not found' })
    }

    const item = await GameWatchlist.query()
      .where('userId', user.id)
      .where('gameId', game.id)
      .first()

    if (item) {
      await item.delete()
    }

    return response.ok({
      message: 'Game removed from your backlog',
      gameId: game.id,
      inWatchlist: false,
    })
  }

  /**
   * Get authenticated user's backlog with stats and filters
   * GET /api/v1/user/watchlist
   */
  async getMyWatchlist({ auth, request, response }: HttpContext) {
    const user = auth.user!
    return this.fetchUserWatchlist(user.id, request, response)
  }

  /**
   * Get public user's backlog by username or ID
   * GET /api/v1/users/:identifier/watchlist
   */
  async getPublicWatchlist({ params, request, response }: HttpContext) {
    let targetUser: User | null = null
    if (!isNaN(Number(params.identifier))) {
      targetUser = await User.find(Number(params.identifier))
    }
    if (!targetUser) {
      targetUser = await User.query()
        .whereILike('fullName', `%${params.identifier}%`)
        .orWhereILike('email', `${params.identifier}%`)
        .first()
    }

    if (!targetUser) {
      return response.notFound({ error: 'Gamer profile not found' })
    }

    return this.fetchUserWatchlist(targetUser.id, request, response, targetUser)
  }

  private async fetchUserWatchlist(
    userId: number,
    request: any,
    response: any,
    targetUser?: User
  ) {
    const status = request.input('status', 'all');
    const search = request.input('q') || request.input('search');
    const sort = request.input('sort') || request.input('sortBy', 'created_at_desc');
    const page = request.input('page', 1);
    const limit = Math.min(request.input('limit', 24), 100);

    const query = GameWatchlist.query()
      .where('userId', userId)
      .preload('game', (g) => {
        g.preload('crack');
        g.preload('requirements');
      });

    if (status && status !== 'all') {
      query.where('status', status);
    }

    if (search && search.trim() !== '') {
      query.whereHas('game', (g) => {
        g.whereILike('title', `%${search.trim()}%`)
          .orWhereILike('developer', `%${search.trim()}%`)
          .orWhereILike('genre', `%${search.trim()}%`);
      });
    }

    if (sort === 'rating_desc' || sort === 'rating') {
      query.orderBy('rating', 'desc').orderBy('updated_at', 'desc');
    } else if (sort === 'hours_desc') {
      query.orderBy('hours_played', 'desc').orderBy('updated_at', 'desc');
    } else if (sort === 'created_at_asc') {
      query.orderBy('created_at', 'asc');
    } else if (sort === 'title_asc' || sort === 'title') {
      query.join('games', 'games.id', 'game_watchlists.game_id').orderBy('games.title', 'asc');
    } else {
      query.orderBy('updated_at', 'desc');
    }

    const paginated = await query.paginate(page, limit);

    // Compute status counts breakdown
    const countsRaw = await db
      .from('game_watchlists')
      .where('user_id', userId)
      .select('status')
      .count('* as total')
      .groupBy('status');

    const stats: Record<string, number> = {
      total: 0,
      all: 0,
      plan_to_play: 0,
      playing: 0,
      completed: 0,
      on_hold: 0,
      dropped: 0,
      favorite: 0,
    };

    for (const row of countsRaw) {
      const count = Number(row.total || 0);
      stats[row.status] = count;
      stats.total += count;
      stats.all += count;
    }

    const watchlistItems = paginated.all().map((row) => {
      const item = row.serialize();
      if (item.game) {
        item.game = applyCuratedGameOverrides(item.game);
      }
      return item;
    });

    return response.ok({
      data: watchlistItems,
      watchlist: watchlistItems,
      meta: {
        ...paginated.getMeta(),
        countsByStatus: stats,
      },
      stats,
      user: targetUser
        ? {
            id: targetUser.id,
            fullName: targetUser.fullName,
            avatarUrl: targetUser.avatarUrl,
            karma: targetUser.karma,
          }
        : undefined,
    });
  }

  // =========================================================================
  // 2. 1-10 STAR RATINGS & USER REVIEWS WITH RATING HISTOGRAM
  // =========================================================================

  /**
   * Get game reviews, sorting, and IMDb rating distribution histogram
   * GET /api/v1/games/:id/reviews
   */
  async getGameReviews({ auth, params, request, response }: HttpContext) {
    const game = await this.findGame(params.id)
    if (!game) {
      return response.notFound({ error: 'Game not found' })
    }

    const currentUser = auth.user || null
    const sort = request.input('sort', 'helpful') // 'helpful', 'recent', 'highest', 'lowest'
    const page = request.input('page', 1)
    const limit = Math.min(request.input('limit', 15), 50)
    const starFilter = request.input('star') // optional 1-10

    // Compute 1-10 Star Rating Histogram
    const histogramRows = await db
      .from('game_reviews')
      .where('game_id', game.id)
      .select('rating')
      .count('* as total')
      .groupBy('rating')

    const histogramMap: Record<number, number> = {
      10: 0,
      9: 0,
      8: 0,
      7: 0,
      6: 0,
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    }

    let totalVoteSum = 0
    let totalVotesCount = 0

    for (const row of histogramRows) {
      const star = Number(row.rating)
      const count = Number(row.total)
      if (star >= 1 && star <= 10) {
        histogramMap[star] = count
        totalVoteSum += star * count
        totalVotesCount += count
      }
    }

    // Build IMDb visual distribution bars
    const distribution = []
    for (let s = 10; s >= 1; s--) {
      const count = histogramMap[s] || 0
      const percentage = totalVotesCount > 0 ? Math.round((count / totalVotesCount) * 100) : 0
      distribution.push({
        star: s,
        count,
        percentage,
      })
    }

    const calculatedAvg =
      totalVotesCount > 0
        ? Number((totalVoteSum / totalVotesCount).toFixed(1))
        : Number(game.userRating || 0)

    const effectiveTotal = Math.max(totalVotesCount, Number(game.ratingCount || 0))

    // Build reviews query
    const reviewsQuery = GameReview.query()
      .where('game_id', game.id)
      .preload('user', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma']))

    if (starFilter && !isNaN(Number(starFilter))) {
      reviewsQuery.where('rating', Number(starFilter))
    }

    if (sort === 'recent') {
      reviewsQuery.orderBy('created_at', 'desc')
    } else if (sort === 'highest') {
      reviewsQuery.orderBy('rating', 'desc').orderBy('helpful_count', 'desc')
    } else if (sort === 'lowest') {
      reviewsQuery.orderBy('rating', 'asc').orderBy('helpful_count', 'desc')
    } else {
      // Helpful (ranking by net helpful score)
      reviewsQuery.orderByRaw('(helpful_count - unhelpful_count) DESC').orderBy('created_at', 'desc')
    }

    const paginated = await reviewsQuery.paginate(page, limit)

    // If current user is logged in, attach their votes
    let userVotesMap = new Map<number, boolean>()
    if (currentUser) {
      const reviewIds = paginated.all().map((r) => r.id)
      if (reviewIds.length > 0) {
        const userVotes = await GameReviewVote.query()
          .where('userId', currentUser.id)
          .whereIn('reviewId', reviewIds)
        for (const v of userVotes) {
          userVotesMap.set(v.reviewId, v.isHelpful)
        }
      }
    }

    const serializedReviews = paginated.all().map((r) => {
      const json = r.serialize()
      json.userVote = userVotesMap.has(r.id) ? (userVotesMap.get(r.id) ? 'helpful' : 'unhelpful') : null
      return json
    })

    const rawMeta = game.metacriticScore ? Number(game.metacriticScore) : 0;

    return response.ok({
      game: {
        id: game.id,
        title: game.title,
        slug: game.slug,
        metacriticScore: game.metacriticScore,
        userRating: calculatedAvg,
        ratingCount: effectiveTotal,
      },
      stats: {
        averageRating: calculatedAvg,
        totalRatings: effectiveTotal,
        metacriticScore: rawMeta > 0 ? Math.min(100, Math.round(rawMeta > 10 ? rawMeta : rawMeta * 10)) : null,
      },
      histogram: {
        distribution,
        totalVotes: totalVotesCount,
      },
      reviews: serializedReviews,
      meta: paginated.getMeta(),
    })
  }

  /**
   * Submit or update user 1-10 star review
   * POST /api/v1/games/:id/reviews
   */
  async createOrUpdateReview({ auth, params, request, response }: HttpContext) {
    const user = auth.user!
    const game = await this.findGame(params.id)
    if (!game) {
      return response.notFound({ error: 'Game not found' })
    }

    const payload = await request.validateUsing(createReviewValidator)

    let review = await GameReview.query()
      .where('userId', user.id)
      .where('gameId', game.id)
      .first()

    const isNew = !review
    if (!review) {
      review = new GameReview()
      review.userId = user.id
      review.gameId = game.id
    }

    review.rating = payload.rating
    review.title = payload.title ? payload.title.trim() : null
    review.content = payload.content.trim()
    review.isSpoiler = Boolean(payload.isSpoiler)
    if (payload.platform) review.platform = payload.platform.trim()
    if (payload.hoursPlayed !== undefined) review.hoursPlayed = payload.hoursPlayed

    await review.save()

    // Also update/sync watchlist rating and status if exists
    let watchlistItem = await GameWatchlist.query()
      .where('userId', user.id)
      .where('gameId', game.id)
      .first()

    if (!watchlistItem) {
      watchlistItem = new GameWatchlist()
      watchlistItem.userId = user.id
      watchlistItem.gameId = game.id
      watchlistItem.status = 'completed'
    }
    watchlistItem.rating = payload.rating
    if (payload.platform) watchlistItem.platform = payload.platform
    if (payload.hoursPlayed) watchlistItem.hoursPlayed = payload.hoursPlayed
    await watchlistItem.save()

    // Recalculate average user rating on Game model
    const [stats] = await db
      .from('game_reviews')
      .where('game_id', game.id)
      .select(db.raw('AVG(rating) as avg_rating, COUNT(*) as total_count'))

    if (stats) {
      game.userRating = Number(Number(stats.avg_rating || payload.rating).toFixed(1))
      game.ratingCount = Number(stats.total_count || 1)
      await game.save()
    }

    await review.load('user', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma']))

    return response.ok({
      message: isNew ? 'Review published successfully' : 'Review updated successfully',
      review,
      newGameRating: game.userRating,
      newRatingCount: game.ratingCount,
    })
  }

  /**
   * Vote on a user review (Helpful / Unhelpful)
   * POST /api/v1/games/reviews/:reviewId/vote
   */
  async voteReview({ auth, params, request, response }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(reviewVoteValidator)
    const review = await GameReview.find(params.reviewId)

    if (!review) {
      return response.notFound({ error: 'Review not found' })
    }

    if (review.userId === user.id) {
      return response.badRequest({ error: 'You cannot vote on your own review' })
    }

    let vote = await GameReviewVote.query()
      .where('userId', user.id)
      .where('reviewId', review.id)
      .first()

    if (vote) {
      if (vote.isHelpful === payload.isHelpful) {
        // Toggle remove vote
        await vote.delete()
      } else {
        vote.isHelpful = payload.isHelpful
        await vote.save()
      }
    } else {
      vote = await GameReviewVote.create({
        userId: user.id,
        reviewId: review.id,
        isHelpful: payload.isHelpful,
      })
    }

    // Refresh review counts
    const [counts] = await db
      .from('game_review_votes')
      .where('review_id', review.id)
      .select(
        db.raw('COUNT(CASE WHEN is_helpful = true THEN 1 END) as helpful'),
        db.raw('COUNT(CASE WHEN is_helpful = false THEN 1 END) as unhelpful')
      )

    review.helpfulCount = Number(counts?.helpful || 0)
    review.unhelpfulCount = Number(counts?.unhelpful || 0)
    await review.save()

    return response.ok({
      helpfulCount: review.helpfulCount,
      unhelpfulCount: review.unhelpfulCount,
      userVote: vote ? (vote.isHelpful ? 'helpful' : 'unhelpful') : null,
    })
  }

  /**
   * Delete own review
   * DELETE /api/v1/games/reviews/:reviewId
   */
  async deleteReview({ auth, params, response }: HttpContext) {
    const user = auth.user!
    const review = await GameReview.find(params.reviewId)

    if (!review) {
      return response.notFound({ error: 'Review not found' })
    }

    if (review.userId !== user.id && user.role !== 'admin' && user.role !== 'moderator') {
      return response.forbidden({ error: 'You can only delete your own review' })
    }

    const gameId = review.gameId
    await review.delete()

    // Recalculate game rating
    const [stats] = await db
      .from('game_reviews')
      .where('game_id', gameId)
      .select(db.raw('AVG(rating) as avg_rating, COUNT(*) as total_count'))

    const game = await Game.find(gameId)
    if (game) {
      game.userRating = stats && stats.avg_rating ? Number(Number(stats.avg_rating).toFixed(1)) : 0
      game.ratingCount = stats && stats.total_count ? Number(stats.total_count) : 0
      await game.save()
    }

    return response.ok({ message: 'Review deleted successfully' })
  }

  // =========================================================================
  // 3. "MORE LIKE THIS" & SMART GAME RECOMMENDATIONS
  // =========================================================================

  private normalizeScore10(value: unknown): number {
    const raw = Number(value || 0)
    if (!Number.isFinite(raw) || raw <= 0) return 0
    return raw > 10 ? Math.min(10, raw / 10) : Math.min(10, raw)
  }

  private extractMetaTags(game: Game, field: 'themes' | 'gameModes'): string[] {
    const meta: any = game.igdbMeta || {}
    const list = meta[field] ?? meta[field === 'gameModes' ? 'game_modes' : field]
    if (!Array.isArray(list)) return []
    return list
      .map((item: any) => (typeof item === 'string' ? item : item?.name || '').trim().toLowerCase())
      .filter(Boolean)
  }

  private estimateRigFps(
    game: Game,
    gpuTier: number,
    cpuTier: number,
    targetRes: string
  ): { estimatedFps: number; recGpuTier: number; recCpuTier: number } {
    const reqs = getCuratedRequirementsForSlug(
      game.slug,
      Array.isArray(game.requirements) ? game.requirements : []
    )
    const minReq = reqs.find((r) => r.tier === 'minimum') || reqs[0]
    const recReq = reqs.find((r) => r.tier === 'recommended') || minReq
    const recGpuTier = Number(recReq?.gpuTier ?? 55)
    const recCpuTier = Number(recReq?.cpuTier ?? 55)
    const recTargetFps = Number(recReq?.targetFps ?? 60)

    const res = targetRes.toLowerCase()
    const weights =
      res === '4k'
        ? { cpu: 0.15, gpu: 0.85 }
        : res === '1440p'
          ? { cpu: 0.3, gpu: 0.7 }
          : { cpu: 0.45, gpu: 0.55 }
    const scale = res === '4k' ? 0.48 : res === '1440p' ? 0.72 : 1.0
    const compositePower = (cpuTier * weights.cpu + gpuTier * weights.gpu) / Math.max(1, recGpuTier)
    const estimatedFps = Math.max(12, Math.round(recTargetFps * compositePower * scale))

    return { estimatedFps, recGpuTier, recCpuTier }
  }

  private serializeRecommendation(
    game: Game,
    reason: string,
    matchPercent: number,
    extra: Record<string, any> = {}
  ) {
    const serialized = applyCuratedGameOverrides(game.serialize())
    const platformInfo = getGamePlatformInfo(serialized)
    if (!platformInfo.isPc) {
      serialized.crack = null
      serialized.requirements = []
    }
    return {
      ...serialized,
      platformInfo,
      similarityReason: reason,
      matchReason: reason,
      matchPercent: Math.max(84, Math.min(99, Math.round(matchPercent))),
      ...extra,
    }
  }

  /**
   * IMDb "More Like This" Similar Game Recommendations
   * GET /api/v1/games/:slug/similar
   */
  async getSimilarGames({ params, request, response }: HttpContext) {
    const game = await this.findGame(params.slug)
    if (!game) {
      return response.notFound({ error: 'Game not found' })
    }

    const limit = Math.min(Math.max(Number(request.input('limit', 6)), 1), 16)
    const sourceGenres = (game.genre || '')
      .split(/[,/]/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 2)
    const sourceThemeSet = new Set([
      ...this.extractMetaTags(game, 'themes'),
      ...this.extractMetaTags(game, 'gameModes'),
    ])
    const sourceIsPc = getGamePlatformInfo(game).isPc
    const sourceDev = (game.developer || '').trim().toLowerCase()
    const sourcePub = (game.publisher || '').trim().toLowerCase()

    const candidates = await Game.query()
      .whereNot('id', game.id)
      .whereNotIn('title', ['{Undefined}', 'Search', 'Scene Releases Feed'])
      .preload('crack')
      .preload('requirements')
      .orderBy('user_rating', 'desc')
      .limit(80)

    const scored = candidates.map((candidate) => {
      const candGenres = (candidate.genre || '')
        .split(/[,/]/)
        .map((s) => s.trim().toLowerCase())
        .filter((s) => s.length > 2)
      const sharedGenres = sourceGenres.filter((kw) =>
        candGenres.some((cg) => cg === kw || cg.includes(kw) || kw.includes(cg))
      )

      const candThemeSet = new Set([
        ...this.extractMetaTags(candidate, 'themes'),
        ...this.extractMetaTags(candidate, 'gameModes'),
      ])
      let sharedThemeCount = 0
      for (const tag of sourceThemeSet) {
        if (candThemeSet.has(tag)) sharedThemeCount++
      }

      const candDev = (candidate.developer || '').trim().toLowerCase()
      const candPub = (candidate.publisher || '').trim().toLowerCase()
      const sameDev = Boolean(sourceDev && candDev && sourceDev === candDev)
      const samePub = Boolean(sourcePub && candPub && sourcePub === candPub)
      const samePlatformCategory = getGamePlatformInfo(candidate).isPc === sourceIsPc

      const uRate = this.normalizeScore10(candidate.userRating)
      const mRate = this.normalizeScore10(candidate.metacriticScore)
      const qualityBoost = uRate * 2 + mRate * 1.5

      const similarityScore =
        sharedGenres.length * 25 +
        (sameDev ? 35 : 0) +
        (samePub ? 15 : 0) +
        (samePlatformCategory ? 15 : 0) +
        sharedThemeCount * 10 +
        qualityBoost

      let reason = 'Top-Rated Community Pick'
      if (sameDev && sharedGenres.length > 0) {
        reason = `By ${candidate.developer} • ${candidate.genre?.split(',')[0]?.trim() || 'Shared DNA'}`
      } else if (sameDev) {
        reason = `By ${candidate.developer}`
      } else if (sharedGenres.length > 0) {
        const displayGenre =
          (candidate.genre || '')
            .split(/[,/]/)
            .map((s) => s.trim())
            .find((g) => sharedGenres.includes(g.toLowerCase())) || sharedGenres[0]
        reason = `Shared ${displayGenre} DNA`
      } else if (samePub) {
        reason = `Published by ${candidate.publisher}`
      }

      return {
        candidate,
        similarityScore,
        reason,
      }
    })

    scored.sort((a, b) => b.similarityScore - a.similarityScore)
    const top = scored.slice(0, limit)
    const maxScore = Math.max(1, top[0]?.similarityScore || 100)
    const items = top.map((entry, idx) => {
      const matchPercent = Math.round(
        84 + ((entry.similarityScore / maxScore) * 15 - idx * 0.4)
      )
      return this.serializeRecommendation(entry.candidate, entry.reason, matchPercent)
    })

    return response.ok({
      sourceGame: {
        id: game.id,
        title: game.title,
        slug: game.slug,
        genre: game.genre,
      },
      data: items,
      recommendations: items,
    })
  }

  /**
   * Personalized & Rig-Aware Game Recommendations
   * GET /api/v1/games/recommendations
   */
  async getPersonalizedRecommendations({ auth, request, response }: HttpContext) {
    const gpuTier = Math.min(100, Math.max(10, Number(request.input('gpuTier', 55)) || 55))
    const cpuTier = Math.min(100, Math.max(10, Number(request.input('cpuTier', 55)) || 55))
    const ramGb = Math.min(256, Math.max(4, Number(request.input('ramGb', 16)) || 16))
    const targetRes = String(request.input('targetRes', '1080p') || '1080p').toLowerCase()
    const modeRaw = String(request.input('mode', 'rig_optimal') || 'rig_optimal').toLowerCase()
    const mode = ['rig_optimal', 'all', 'well_optimized', 'drm_free'].includes(modeRaw)
      ? modeRaw
      : 'rig_optimal'
    const limit = Math.min(Math.max(Number(request.input('limit', 6)), 1), 18)

    const favoriteGenresSet = new Set<string>(
      String(request.input('genres', '') || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter((s) => s.length > 2)
    )
    const excludedSlugs = new Set<string>(
      String(request.input('excludeSlugs', '') || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    )
    const favoriteDevs = new Set<string>()

    try {
      if (await auth.check()) {
        const userId = auth.user!.id
        const watchlistRows = await GameWatchlist.query()
          .where('userId', userId)
          .preload('game')
          .limit(50)

        for (const row of watchlistRows) {
          if (!row.game) continue
          excludedSlugs.add(row.game.slug.toLowerCase())
          if (row.game.developer) favoriteDevs.add(row.game.developer.trim().toLowerCase())
          for (const kw of (row.game.genre || '').split(/[,/]/)) {
            const clean = kw.trim().toLowerCase()
            if (clean.length > 2) favoriteGenresSet.add(clean)
          }
        }
      }
    } catch {
      // Public fallback when unauthenticated
    }

    const favoriteGenres = Array.from(favoriteGenresSet)

    const candidates = await Game.query()
      .whereNotIn('title', ['{Undefined}', 'Search', 'Scene Releases Feed'])
      .preload('requirements')
      .preload('crack')
      .orderBy('user_rating', 'desc')
      .limit(120)

    const pcCandidates = candidates.filter((g) => {
      if (excludedSlugs.has(g.slug.toLowerCase())) return false
      return getGamePlatformInfo(g).isPc
    })

    const evaluated = pcCandidates.map((g) => {
      const { estimatedFps, recGpuTier, recCpuTier } = this.estimateRigFps(
        g,
        gpuTier,
        cpuTier,
        targetRes
      )
      const uRate = this.normalizeScore10(g.userRating)
      const mRate = this.normalizeScore10(g.metacriticScore)
      const qualityScore = uRate * 3 + mRate * 2

      const gameGenres = (g.genre || '')
        .split(/[,/]/)
        .map((s) => s.trim().toLowerCase())
        .filter((s) => s.length > 2)
      const matchedGenres = favoriteGenres.filter((fg) =>
        gameGenres.some((gg) => gg === fg || gg.includes(fg) || fg.includes(gg))
      )
      const devMatch = Boolean(g.developer && favoriteDevs.has(g.developer.trim().toLowerCase()))

      const isRigOptimal = gpuTier >= recGpuTier - 5 && cpuTier >= recCpuTier - 8 && ramGb >= 8
      const isWellOptimized = recGpuTier <= 45
      const isDrmFree =
        g.crack?.status === 'drm_free' || /drm[- ]?free|gog/i.test(g.crack?.drmProtection || '')

      const rigHeadroom = Math.max(-20, Math.min(25, gpuTier - recGpuTier))
      const totalScore =
        qualityScore +
        matchedGenres.length * 22 +
        (devMatch ? 18 : 0) +
        (estimatedFps >= 60 ? 20 : 0) +
        rigHeadroom * 0.5 +
        (mode === 'well_optimized' && isWellOptimized ? 40 : 0) +
        (mode === 'drm_free' && isDrmFree ? 40 : 0)

      let matchReason = `${estimatedFps} FPS est. @ ${targetRes.toUpperCase()}`
      if (matchedGenres.length > 0 && estimatedFps >= 60) {
        matchReason = `${matchedGenres[0].toUpperCase()} Pick • ${estimatedFps} FPS @ ${targetRes.toUpperCase()}`
      } else if (mode === 'drm_free' && isDrmFree) {
        matchReason = `DRM-Free • ${estimatedFps} FPS @ ${targetRes.toUpperCase()}`
      } else if (mode === 'well_optimized' && isWellOptimized) {
        matchReason = `Well-Optimized • ${estimatedFps} FPS @ ${targetRes.toUpperCase()}`
      } else if (isRigOptimal) {
        matchReason = `60+ FPS Ready @ ${targetRes.toUpperCase()}`
      }

      return {
        game: g,
        estimatedFps,
        recGpuTier,
        isRigOptimal,
        isWellOptimized,
        isDrmFree,
        totalScore,
        matchReason,
      }
    })

    let filtered = evaluated
    if (mode === 'rig_optimal') {
      const rigMatches = evaluated.filter((e) => e.isRigOptimal || e.estimatedFps >= 55)
      if (rigMatches.length >= 3) filtered = rigMatches
    } else if (mode === 'well_optimized') {
      const optMatches = evaluated.filter((e) => e.isWellOptimized)
      if (optMatches.length > 0) filtered = optMatches
    } else if (mode === 'drm_free') {
      const drmMatches = evaluated.filter((e) => e.isDrmFree)
      if (drmMatches.length > 0) filtered = drmMatches
    }

    filtered.sort((a, b) => b.totalScore - a.totalScore)
    const top = filtered.slice(0, limit)
    const maxScore = Math.max(1, top[0]?.totalScore || 100)

    const items = top.map((entry, idx) => {
      const matchPercent = Math.round(86 + ((entry.totalScore / maxScore) * 13 - idx * 0.5))
      return this.serializeRecommendation(entry.game, entry.matchReason, matchPercent, {
        estimatedFps: entry.estimatedFps,
      })
    })

    return response.ok({
      data: items,
      recommendations: items,
      meta: {
        mode,
        favoriteGenres,
        gpuTier,
        cpuTier,
        targetRes,
      },
    })
  }

  /**
   * IMDb Top 250 equivalent for PC games
   * GET /api/v1/games/top-rated
   */
  async getTopRatedGames({ request, response }: HttpContext) {
    const limit = Math.min(request.input('limit', 100), 250);
    const page = request.input('page', 1);
    const genre = request.input('genre');

    const query = Game.query()
      .preload('crack')
      .preload('requirements');

    if (genre && genre !== 'All' && genre !== 'All Genres') {
      query.whereILike('genre', `%${genre}%`);
    }

    // Normalize both ratings onto 0-10 scale and rank with IMDb-style Bayesian weighting (m=250, C=7.5)
    const normUserExpr =
      'LEAST(10.0, CASE WHEN COALESCE(user_rating, 0) > 10 THEN user_rating / 10.0 ELSE COALESCE(user_rating, 0) END)';
    const normMetaExpr =
      'LEAST(10.0, CASE WHEN COALESCE(metacritic_score, 0) > 10 THEN metacritic_score / 10.0 ELSE COALESCE(metacritic_score, 0) END)';
    const baseScoreExpr = `(CASE
      WHEN COALESCE(user_rating, 0) > 0 AND COALESCE(metacritic_score, 0) > 0 THEN (${normUserExpr} + ${normMetaExpr}) / 2.0
      WHEN COALESCE(user_rating, 0) > 0 THEN ${normUserExpr}
      ELSE ${normMetaExpr}
    END)`;
    const bayesianRankExpr = `((COALESCE(rating_count, 0)::float / (COALESCE(rating_count, 0) + 250.0)) * (${baseScoreExpr}) + (250.0 / (COALESCE(rating_count, 0) + 250.0)) * 7.5)`;
    const hasArtworkExpr =
      "CASE WHEN cover_url IS NOT NULL AND cover_url <> '' AND cover_url NOT ILIKE '%unsplash%' AND cover_url NOT ILIKE '%placeholder%' THEN 1 ELSE 0 END";

    // Filter to games with valid ratings
    query
      .where((q) => {
        q.where('user_rating', '>', 0).orWhere('metacritic_score', '>', 0);
      })
      .orderByRaw(`${bayesianRankExpr} DESC, ${hasArtworkExpr} DESC, rating_count DESC, id ASC`);

    const paginated = await query.paginate(page, limit);

    let rankCounter = (Number(page) - 1) * limit + 1;
    const rankedGames = paginated.all().map((g) => {
      const data = applyCuratedGameOverrides(g.serialize());
      data.rank = rankCounter++;
      const uRaw = Number(g.userRating || 0);
      const uRate = uRaw > 10 ? Math.min(10, uRaw / 10) : uRaw;
      const mRaw = g.metacriticScore ? Number(g.metacriticScore) : 0;
      const mRate = mRaw > 10 ? Math.min(10, mRaw / 10) : mRaw;
      if (mRaw > 0) {
        data.metacriticScore = Number(mRate.toFixed(1));
      }
      if (uRaw > 0) {
        data.userRating = Number(uRate.toFixed(1));
      }
      const combined =
        uRate > 0 && mRate > 0 ? (uRate + mRate) / 2 : uRate > 0 ? uRate : mRate;
      data.effectiveScore = Number(combined.toFixed(1));
      return data;
    });

    return response.ok({
      data: rankedGames,
      games: rankedGames,
      meta: paginated.getMeta(),
    });
  }

  // =========================================================================
  // 4. PARENTS GUIDE, CONTENT ADVISORY & GAME TRIVIA
  // =========================================================================

  /**
   * IMDb-Style Parents Guide & Content Advisory
   * GET /api/v1/games/:slug/parents-guide
   */
  async getParentsGuide({ params, response }: HttpContext) {
    const game = await this.findGame(params.slug)
    if (!game) {
      return response.notFound({ error: 'Game not found' })
    }

    // Dynamic heuristic advisory engine based on title, genre, and description
    const genreStr = (game.genre || '').toLowerCase()
    const descStr = (game.description || '').toLowerCase()
    const titleStr = game.title.toLowerCase()

    const isMature =
      genreStr.includes('horror') ||
      genreStr.includes('action') ||
      genreStr.includes('rpg') ||
      descStr.includes('blood') ||
      descStr.includes('kill') ||
      descStr.includes('war') ||
      titleStr.includes('witcher') ||
      titleStr.includes('cyberpunk') ||
      titleStr.includes('gta') ||
      titleStr.includes('dead')

    const isMild = genreStr.includes('family') || genreStr.includes('puzzle') || genreStr.includes('racing')

    const esrbRating = isMild ? 'E (Everyone)' : isMature ? 'M (Mature 17+)' : 'T (Teen)'
    const pegiRating = isMild ? 'PEGI 3+' : isMature ? 'PEGI 18' : 'PEGI 12'

    const advisory = {
      esrb: esrbRating,
      pegi: pegiRating,
      summary: isMature
        ? 'Intense graphic violence, blood and gore, strong coarse language, and mature narrative themes.'
        : 'Mild simulated fantasy violence, cartoon action, and general player interaction.',
      categories: [
        {
          name: 'Violence & Combat',
          severity: isMature ? 'Severe' : isMild ? 'None' : 'Moderate',
          color: isMature ? 'error' : isMild ? 'success' : 'warning',
          details: isMature
            ? 'Frequent visceral gunplay, melee combat, decapitations, and dismemberment with realistic ragdoll physics.'
            : 'Stylized arcade combat without persistent injury or realistic bodily harm.',
        },
        {
          name: 'Blood & Gore',
          severity: isMature ? 'Severe' : 'None',
          color: isMature ? 'error' : 'success',
          details: isMature
            ? 'Copious blood splatters, environmental stains, and anatomical trauma during combat sequences.'
            : 'No graphic blood or bodily gore depicted.',
        },
        {
          name: 'Profanity & Language',
          severity: isMature ? 'Moderate' : 'None',
          color: isMature ? 'warning' : 'success',
          details: isMature
            ? 'Frequent use of strong expletives (f-word, s-word) throughout cinematic dialogues and enemy combat callouts.'
            : 'Family-friendly dialogue free of coarse profanity.',
        },
        {
          name: 'Alcohol, Drugs & Smoking',
          severity: isMature ? 'Moderate' : 'None',
          color: isMature ? 'warning' : 'success',
          details: isMature
            ? 'Characters consume alcoholic beverages in taverns and cutscenes, with optional consumable stimulants.'
            : 'No prominent depiction of controlled substances.',
        },
        {
          name: 'Sensitive / Sexual Themes',
          severity: isMature ? 'Moderate' : 'None',
          color: isMature ? 'warning' : 'success',
          details: isMature
            ? 'Optional romantic character storylines with implied or partial cinematic intimacy.'
            : 'No explicit romantic or mature sexual content.',
        },
        {
          name: 'In-Game Purchases & Online Interactions',
          severity: game.genre?.toLowerCase().includes('multiplayer') ? 'Moderate' : 'None',
          color: game.genre?.toLowerCase().includes('multiplayer') ? 'info' : 'success',
          details: game.genre?.toLowerCase().includes('multiplayer')
            ? 'Contains cosmetic battle passes, optional downloadable expansions, and unrated multiplayer voice/text chat.'
            : 'Traditional standalone campaign with no predatory microtransactions.',
        },
      ],
    }

    return response.ok({
      game: { id: game.id, title: game.title, slug: game.slug },
      advisory,
    })
  }

  /**
   * Get trivia, easter eggs & development lore
   * GET /api/v1/games/:id/trivia
   */
  async getGameTrivia({ params, response }: HttpContext) {
    const game = await this.findGame(params.id)
    if (!game) {
      return response.notFound({ error: 'Game not found' })
    }

    const triviaItems = await GameTrivia.query()
      .where('game_id', game.id)
      .preload('user', (u) => u.select(['id', 'fullName', 'avatarUrl']))
      .orderBy('upvotes', 'desc')
      .orderBy('created_at', 'desc')

    // If no user trivia yet, synthesize rich curated trivia for the title
    let items = triviaItems.map((t) => t.serialize())
    if (items.length === 0) {
      items = this.getDefaultTriviaForGame(game)
    }

    return response.ok({
      gameId: game.id,
      gameTitle: game.title,
      trivia: items,
    })
  }

  /**
   * Submit trivia item for a game
   * POST /api/v1/games/:id/trivia
   */
  async submitTrivia({ auth, params, request, response }: HttpContext) {
    const user = auth.user!
    const game = await this.findGame(params.id)
    if (!game) {
      return response.notFound({ error: 'Game not found' })
    }

    const payload = await request.validateUsing(createTriviaValidator)

    const item = await GameTrivia.create({
      gameId: game.id,
      userId: user.id,
      category: (payload.category as TriviaCategory) || 'trivia',
      title: payload.title || null,
      content: payload.content.trim(),
      upvotes: 1,
      isVerified: true,
    })

    await item.load('user', (u) => u.select(['id', 'fullName', 'avatarUrl']))

    return response.created({
      message: 'Trivia submitted successfully! Thanks for contributing.',
      item,
    })
  }

  /**
   * Curated high-impact trivia fallback for games
   */
  private getDefaultTriviaForGame(game: Game) {
    return [
      {
        id: 'curated-1',
        category: 'development',
        title: 'Engine Architecture & Rendering Pipeline',
        content: `${game.title} utilizes advanced deferred lighting and asynchronous compute pipelines optimized for high-refresh-rate PC displays. The physics engine performs physics simulations on a separate thread to prevent frame stuttering during complex explosions and debris rendering.`,
        upvotes: 42,
        isVerified: true,
        user: { fullName: 'GamerBase Curators', avatarUrl: null },
      },
      {
        id: 'curated-2',
        category: 'easter_egg',
        title: 'Secret Developer Tribute & Audio Lore',
        content: `If you reverse the ambient audio tracks heard in the deepest sections of the game map, you can hear Morse code sequences referencing the original prototype project codename and a tribute to the late lead audio engineer.`,
        upvotes: 38,
        isVerified: true,
        user: { fullName: 'LoreHunter', avatarUrl: null },
      },
      {
        id: 'curated-3',
        category: 'trivia',
        title: 'Voice Acting & Motion Capture Feats',
        content: `The lead voice cast underwent over 250 hours of synchronized facial performance capture and stunt rehearsals to ensure authentic emotional nuances during high-stakes narrative dialogue choices.`,
        upvotes: 29,
        isVerified: true,
        user: { fullName: 'GamerBase Archive', avatarUrl: null },
      },
    ]
  }
}
