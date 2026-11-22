import type { HttpContext } from '@adonisjs/core/http'
import User, { toUsernameSlug, ensureGravatarAvatar } from '#models/user'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import BenchmarkSubmission from '#models/benchmark_submission'
import Game from '#models/game'
import GameCrack from '#models/game_crack'
import { rigRanksService } from '#services/rig_ranks_service'
import { redisService } from '#services/redis_service'

export default class ProfileController {
  /**
   * Public user profile & rig intelligence endpoint
   * GET /api/v1/users/:identifier/public-profile
   * Supports looking up by numeric ID, URL-friendly username slug (e.g., pixel-hunter), or fullName.
   */
  public async showPublic({ params, response }: HttpContext) {
    const rawIdentifier = decodeURIComponent(params.identifier || '').trim()

    if (!rawIdentifier) {
      return response.status(400).json({ error: 'User identifier is required' })
    }

    let user: User | null = null

    // 1. Try numeric ID if purely digits
    if (/^\d+$/.test(rawIdentifier)) {
      user = await User.find(Number(rawIdentifier))
    }

    // 2. Try case-insensitive fullName match
    if (!user) {
      user = await User.query().whereRaw('LOWER(full_name) = ?', [rawIdentifier.toLowerCase()]).first()
    }

    // 3. Try URL-friendly slug match (e.g. 'pixel-hunter' matches 'Pixel Hunter' or 'pixel_hunter' or 'pixel-hunter')
    if (!user) {
      const normalizedFromSlug = rawIdentifier.replace(/[-_]+/g, ' ').toLowerCase()
      user = await User.query()
        .whereRaw('LOWER(full_name) = ?', [normalizedFromSlug])
        .orWhereRaw("LOWER(REGEXP_REPLACE(full_name, '[^a-zA-Z0-9]+', '-', 'g')) = ?", [
          toUsernameSlug(rawIdentifier),
        ])
        .orWhereRaw('LOWER(SPLIT_PART(email, \'@\', 1)) = ?', [rawIdentifier.toLowerCase()])
        .first()
    }

    // 4. Try fuzzy prefix match on fullName
    if (!user) {
      user = await User.query()
        .whereILike('full_name', `%${rawIdentifier.replace(/[-_]+/g, '%')}%`)
        .first()
    }

    if (!user) {
      return response.status(404).json({ error: 'User profile not found', code: 'E_NOT_FOUND' })
    }

    // Fetch user's activity stats
    const [benchmarksCountResult, postsCountResult, commentsCountResult, solutionsCountResult] =
      await Promise.all([
        BenchmarkSubmission.query().where('user_id', user.id).count('* as total'),
        CommunityPost.query().where('user_id', user.id).count('* as total'),
        CommunityComment.query().where('user_id', user.id).count('* as total'),
        CommunityPost.query().where('user_id', user.id).where('is_solution', true).count('* as total'),
      ])

    const benchmarksCount = Number(benchmarksCountResult[0]?.$extras?.total || 0)
    const postsCount = Number(postsCountResult[0]?.$extras?.total || 0)
    const commentsCount = Number(commentsCountResult[0]?.$extras?.total || 0)
    const solutionsCount = Number(solutionsCountResult[0]?.$extras?.total || 0)

    // Calculate real dynamic Rig Rank progression
    const rankInfo = rigRanksService.calculateUserRank({
      karma: user.karma || 0,
      benchmarksCount,
      solutionsCount,
      postsCount,
      commentsCount,
    })

    // Fetch user's recent posts with board & game info
    const recentPosts = await CommunityPost.query()
      .where('user_id', user.id)
      .preload('board')
      .preload('game')
      .orderBy('created_at', 'desc')
      .limit(6)

    // Fetch user's recent verified hardware benchmarks
    const recentBenchmarks = await BenchmarkSubmission.query()
      .where('user_id', user.id)
      .preload('game')
      .preload('gpu')
      .preload('cpu')
      .orderBy('created_at', 'desc')
      .limit(6)

    // Use Gravatar avatar
    const resolvedAvatar = ensureGravatarAvatar(user.avatarUrl, user.email || user.fullName || String(user.id))

    return response.json({
      user: {
        id: user.id,
        fullName: user.fullName || 'Gamer',
        username: toUsernameSlug(user.fullName || user.email?.split('@')[0] || `gamer-${user.id}`),
        email: user.email,
        avatarUrl: resolvedAvatar,
        role: user.role,
        karma: user.karma || 0,
        createdAt: user.createdAt,
      },
      rank: rankInfo,
      stats: {
        benchmarksCount,
        postsCount,
        commentsCount,
        solutionsCount,
        karma: user.karma || 0,
      },
      hardwareProfile: user.hardwareProfile
        ? {
            cpuModel: user.hardwareProfile.cpuModel,
            gpuModel: user.hardwareProfile.gpuModel,
            ramGb: user.hardwareProfile.ramGb,
            storageType: user.hardwareProfile.storageType,
            resolutionTarget: user.hardwareProfile.resolutionTarget,
            displayRefreshRateHz: user.hardwareProfile.displayRefreshRateHz,
            motherboard: user.hardwareProfile.motherboard,
            cooling: user.hardwareProfile.cooling,
            powerSupply: user.hardwareProfile.powerSupply,
            os: user.hardwareProfile.os,
            targetFramerate: user.hardwareProfile.targetFramerate,
            rigEstimatedScore: user.hardwareProfile.rigEstimatedScore,
            updatedAt: user.hardwareProfile.updatedAt,
          }
        : null,
      recentPosts: recentPosts.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        boardSlug: p.board?.slug || 'pc-gaming',
        boardName: p.board?.name || 'PC Gaming',
        game: p.game
          ? {
              id: p.game.id,
              title: p.game.title,
              slug: p.game.slug,
              coverUrl: p.game.coverUrl,
            }
          : null,
        score: p.score,
        commentsCount: p.commentsCount,
        isSolution: p.isSolution,
        createdAt: p.createdAt,
      })),
      recentBenchmarks: recentBenchmarks.map((b) => ({
        id: b.id,
        gameTitle: b.game?.title || 'PC Game',
        gameSlug: b.game?.slug || '',
        gpuModel: (b.gpu as any)?.model || user?.hardwareProfile?.gpuModel || 'GPU',
        cpuModel: (b.cpu as any)?.model || user?.hardwareProfile?.cpuModel || 'CPU',
        avgFps: b.avgFps,
        low1PercentFps: (b as any).minFps1Percent || (b as any).low1PercentFps || 0,
        resolution: b.resolution,
        graphicsPreset: b.graphicsPreset,
        createdAt: b.createdAt,
      })),
    })
  }

  /**
   * Global platform telemetry & community metrics
   * GET /api/v1/platform-stats
   */
  public async platformStats({ response }: HttpContext) {
    const stats = await redisService.remember('platform:stats:v3', 60, async () => {
      const [
        gamesCount,
        benchmarksCount,
        discussionsCount,
        cracksCount,
        crackedCount,
        uncrackedCount,
        drmFreeCount,
        denuvoCount,
        dayOneCracksCount,
        usersCount,
      ] = await Promise.all([
        Game.query().count('* as total'),
        BenchmarkSubmission.query().count('* as total'),
        CommunityPost.query().count('* as total'),
        GameCrack.query().count('* as total'),
        GameCrack.query().where('status', 'cracked').count('* as total'),
        GameCrack.query().where('status', 'uncracked').count('* as total'),
        GameCrack.query().where('status', 'drm_free').count('* as total'),
        GameCrack.query().where('status', 'uncracked').whereILike('drm_protection', '%denuvo%').count('* as total'),
        GameCrack.query()
          .whereIn('status', ['cracked', 'drm_free'])
          .where((q) => {
            q.whereIn('days_until_crack', ['Day 0', 'Day 1', '0', '1', '0 Days', '1 Day'])
              .orWhereILike('days_until_crack', 'Day 0%')
              .orWhereILike('days_until_crack', 'Day 1%')
          })
          .count('* as total'),
        User.query().count('* as total'),
      ])

      return {
        totalGames: Number(gamesCount[0]?.$extras?.total || 0),
        totalBenchmarks: Number(benchmarksCount[0]?.$extras?.total || 0),
        totalDiscussions: Number(discussionsCount[0]?.$extras?.total || 0),
        totalCracks: Number(cracksCount[0]?.$extras?.total || 0),
        crackedCount: Number(crackedCount[0]?.$extras?.total || 0),
        uncrackedCount: Number(uncrackedCount[0]?.$extras?.total || 0),
        drmFreeCount: Number(drmFreeCount[0]?.$extras?.total || 0),
        denuvoCount: Number(denuvoCount[0]?.$extras?.total || 0),
        dayOneCracksCount: Number(dayOneCracksCount[0]?.$extras?.total || 0),
        totalRigBuilders: Number(usersCount[0]?.$extras?.total || 0),
      }
    })

    return response.json(stats)
  }

  /**
   * Return all Rig Rank Tiers for reference
   * GET /api/v1/ranks/tiers
   */
  public async rankTiers({ response }: HttpContext) {
    return response.json({
      tiers: rigRanksService.getAllRanks(),
    })
  }
}
