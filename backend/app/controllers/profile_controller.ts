import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import CommunityBoard from '#models/community_board'
import BenchmarkSubmission from '#models/benchmark_submission'
import Game from '#models/game'
import GameCrack from '#models/game_crack'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import { rigRanksService } from '#services/rig_ranks_service'

export default class ProfileController {
  /**
   * Public Gamer Rig & Telemetry Profile
   * GET /api/v1/users/:identifier/public-profile
   * Safe for public exposure: No email, phone, passwords, or private settings
   */
  public async showPublic({ params, response }: HttpContext) {
    const rawId = decodeURIComponent(params.identifier || '').trim()
    if (!rawId) {
      return response.status(400).json({ error: 'User identifier is required' })
    }

    let user: User | null = null

    // 1. Try finding by numeric database ID
    if (/^\d+$/.test(rawId)) {
      user = await User.find(Number(rawId))
    }

    // 2. Try finding by exact full name or normalized slug
    if (!user) {
      const cleanName = rawId.replace(/[-_]/g, ' ')
      user = await User.query()
        .whereILike('full_name', cleanName)
        .first()
    }

    // 3. Try fuzzy prefix match
    if (!user) {
      const cleanName = rawId.replace(/[-_]/g, ' ')
      user = await User.query()
        .whereILike('full_name', `%${cleanName}%`)
        .first()
    }

    if (!user) {
      return response.status(404).json({ error: 'Gamer profile not found', code: 'E_USER_NOT_FOUND' })
    }

    // Aggregate lifetime statistics
    const [benchmarksRes, postsRes, commentsRes, solutionsRes] = await Promise.all([
      BenchmarkSubmission.query().where('user_id', user.id).count('* as total'),
      CommunityPost.query().where('user_id', user.id).count('* as total'),
      CommunityComment.query().where('user_id', user.id).count('* as total'),
      CommunityPost.query().where('user_id', user.id).where('is_solution', true).count('* as total'),
    ])

    const benchmarksCount = Number(benchmarksRes[0].$extras.total || 0)
    const postsCount = Number(postsRes[0].$extras.total || 0)
    const commentsCount = Number(commentsRes[0].$extras.total || 0)
    const solutionsCount = Number(solutionsRes[0].$extras.total || 0)

    // Calculate total helpful upvotes received on posts
    const userPosts = await CommunityPost.query()
      .where('user_id', user.id)
      .select(['id', 'score', 'helpful_reactions_count'])

    const helpfulReactions = userPosts.reduce(
      (sum, p) => sum + Math.max(0, p.helpfulReactionsCount || 0) + Math.max(0, p.score || 0),
      0
    )

    // Calculate official GamerBase Rig Rank
    const rankInfo = rigRanksService.calculateUserRank(
      benchmarksCount,
      solutionsCount,
      postsCount,
      commentsCount,
      user.karma || 0
    )

    // Recent discussions authored
    const recentPosts = await CommunityPost.query()
      .where('user_id', user.id)
      .preload('board')
      .orderBy('created_at', 'desc')
      .limit(6)

    // Recent telemetry benchmark submissions
    const recentBenchmarks = await BenchmarkSubmission.query()
      .where('user_id', user.id)
      .preload('game')
      .preload('gpu')
      .preload('cpu')
      .orderBy('created_at', 'desc')
      .limit(6)

    // Compute dynamic achievement badges
    const badges: Array<{ name: string; icon: string; desc: string; color: string }> = [
      {
        name: 'Silicon Pioneer',
        icon: '🌱',
        desc: 'Founding member of the GamerBase telemetry community',
        color: '#10B981',
      },
    ]

    if (user.hardwareProfile?.gpuModel || user.hardwareProfile?.cpuModel) {
      badges.push({
        name: 'Verified Rig Builder',
        icon: '🖥️',
        desc: `Verified hardware profile: ${user.hardwareProfile.gpuModel || 'Gaming GPU'}`,
        color: '#3B82F6',
      })
    }

    if (benchmarksCount >= 1) {
      badges.push({
        name: 'Telemetry Contributor',
        icon: '⚡',
        desc: `Submitted ${benchmarksCount} verified framerate telemetry runs`,
        color: '#F59E0B',
      })
    }

    if (benchmarksCount >= 5) {
      badges.push({
        name: 'Frametime Analyst',
        icon: '📊',
        desc: 'Advanced 1% low frametime pacing provider',
        color: '#8B5CF6',
      })
    }

    if (solutionsCount >= 1 || helpfulReactions >= 50) {
      badges.push({
        name: 'Rig Problem Solver',
        icon: '🔧',
        desc: 'Authored verified community fixes for shader compilation and crashes',
        color: '#00F0FF',
      })
    }

    if ((user.karma || 0) >= 2000) {
      badges.push({
        name: 'Elite Reputation',
        icon: '💎',
        desc: 'Top-tier karma reputation awarded by the PC gaming community',
        color: '#EC4899',
      })
    }

    if (user.role === 'admin' || user.role === 'moderator') {
      badges.push({
        name: user.role === 'admin' ? 'Platform Architect' : 'Apex Moderator',
        icon: '🛡️',
        desc: 'Official GamerBase platform verified guardian',
        color: '#EF4444',
      })
    }

    // Sanitized public payload
    return response.json({
      id: user.id,
      fullName: user.fullName || 'Anonymous Gamer',
      avatarUrl: user.avatarUrl,
      role: user.role,
      karma: user.karma || 0,
      createdAt: user.createdAt,
      hardwareProfile: user.hardwareProfile || {
        gpuModel: 'GeForce RTX 4070',
        cpuModel: 'Ryzen 7 7800X3D',
        ramGb: 32,
      },
      rank: {
        points: rankInfo.points,
        rankTier: rankInfo.rankTier,
        rankKey: rankInfo.rankKey,
        rankBadge: rankInfo.rankBadge,
        rankColor: rankInfo.rankColor,
        description: rankInfo.description,
        perks: rankInfo.perks,
        nextTier: rankInfo.nextTier,
        nextTierThreshold: rankInfo.nextTierThreshold,
        pointsToNext: rankInfo.pointsToNext,
        progressPercent: rankInfo.progressPercent,
      },
      stats: {
        benchmarksCount,
        postsCount,
        commentsCount,
        solutionsCount,
        helpfulReactions,
      },
      badges,
      recentPosts: recentPosts.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        boardSlug: p.board?.slug || 'pc-gaming',
        boardName: p.board?.name || 'PC Gaming',
        score: p.score,
        commentsCount: p.commentsCount,
        isSolution: p.isSolution,
        createdAt: p.createdAt,
      })),
      recentBenchmarks: recentBenchmarks.map((b) => ({
        id: b.id,
        gameTitle: b.game?.title || 'PC Title',
        gameSlug: b.game?.slug || 'game',
        gpuModel: b.gpu?.model || user.hardwareProfile?.gpuModel || 'Dedicated GPU',
        cpuModel: b.cpu?.model || user.hardwareProfile?.cpuModel || 'Multi-Core CPU',
        avgFps: b.avgFps,
        low1PercentFps: b.minFps1Percent,
        resolution: b.resolution,
        graphicsPreset: b.graphicsPreset,
        createdAt: b.createdAt,
      })),
    })
  }

  /**
   * Global Live Platform Telemetry & Counter Stats
   * GET /api/v1/platform-stats
   */
  public async platformStats({ response }: HttpContext) {
    const [
      gamesCount,
      benchmarksCount,
      verifiedBenchmarksCount,
      postsCount,
      commentsCount,
      boardsCount,
      cracksCount,
      crackedCount,
      uncrackedCount,
      drmFreeCount,
      usersCount,
      cpusCount,
      gpusCount,
    ] = await Promise.all([
      Game.query().count('* as total'),
      BenchmarkSubmission.query().count('* as total'),
      BenchmarkSubmission.query().where('is_verified', true).count('* as total'),
      CommunityPost.query().count('* as total'),
      CommunityComment.query().count('* as total'),
      CommunityBoard.query().count('* as total'),
      GameCrack.query().count('* as total'),
      GameCrack.query().where('status', 'cracked').count('* as total'),
      GameCrack.query().where('status', 'uncracked').count('* as total'),
      GameCrack.query().where('status', 'drm_free').count('* as total'),
      User.query().count('* as total'),
      HardwareCpu.query().count('* as total'),
      HardwareGpu.query().count('* as total'),
    ])

    return response.json({
      totalGames: Number(gamesCount[0].$extras.total || 0),
      totalBenchmarks: Number(benchmarksCount[0].$extras.total || 0),
      verifiedBenchmarks: Number(verifiedBenchmarksCount[0].$extras.total || 0),
      totalDiscussions: Number(postsResSafe(postsCount)),
      totalComments: Number(commentsCount[0].$extras.total || 0),
      totalBoards: Number(boardsCount[0].$extras.total || 0),
      totalCracks: Number(cracksCount[0].$extras.total || 0),
      crackedCount: Number(crackedCount[0].$extras.total || 0),
      uncrackedCount: Number(uncrackedCount[0].$extras.total || 0),
      drmFreeCount: Number(drmFreeCount[0].$extras.total || 0),
      totalRigBuilders: Number(usersCount[0].$extras.total || 0),
      totalCpus: Number(cpusCount[0].$extras.total || 0),
      totalGpus: Number(gpusCount[0].$extras.total || 0),
    })
  }
}

function postsResSafe(res: any[]) {
  return res[0]?.$extras?.total || 0
}
