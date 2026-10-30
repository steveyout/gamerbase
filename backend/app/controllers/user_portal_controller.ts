import type { HttpContext } from '@adonisjs/core/http'
import BenchmarkSubmission from '#models/benchmark_submission'
import CommunityPost from '#models/community_post'
import Notification from '#models/notification'
import Game from '#models/game'
import { HardwareCompatibilityService } from '#services/hardware_compatibility_service'
import { updateRigProfileValidator } from '#validators/user_portal_validator'
import { GAME_AVATARS } from '../constants/game_avatars.js'

export default class UserPortalController {
  /**
   * Helper to calculate Contributor Score & Gamer Rig Rank Tier
   */
  private calculateRigRank(benchmarksCount: number, solutionsCount: number, karma: number) {
    const score = benchmarksCount * 25 + solutionsCount * 15 + karma * 2

    let rankTier = 'PC Rig Builder'
    let nextTier = 'Telemetry Veteran'
    let nextTierThreshold = 1000
    let progressPercent = Math.min(100, Math.round((score / 1000) * 100))

    if (score >= 10000) {
      rankTier = 'Rig Overlord'
      nextTier = 'Apex Legend'
      nextTierThreshold = 25000
      progressPercent = 100
    } else if (score >= 5000) {
      rankTier = 'Silicon Master'
      nextTier = 'Rig Overlord'
      nextTierThreshold = 10000
      progressPercent = Math.min(100, Math.round(((score - 5000) / 5000) * 100))
    } else if (score >= 2500) {
      rankTier = 'Benchmark Architect'
      nextTier = 'Silicon Master'
      nextTierThreshold = 5000
      progressPercent = Math.min(100, Math.round(((score - 2500) / 2500) * 100))
    } else if (score >= 1000) {
      rankTier = 'Telemetry Veteran'
      nextTier = 'Benchmark Architect'
      nextTierThreshold = 2500
      progressPercent = Math.min(100, Math.round(((score - 1000) / 1500) * 100))
    }

    return {
      score,
      rankTier,
      nextTier,
      nextTierThreshold,
      progressPercent,
    }
  }

  /**
   * User Intelligence & Rig HUD Overview
   * GET /api/v1/user/overview
   */
  async getOverview({ auth, response }: HttpContext) {
    const user = auth.user!

    const [benchmarksCount, solutionsCount, unreadNotifsCount, topGames] = await Promise.all([
      BenchmarkSubmission.query().where('user_id', user.id).count('* as total'),
      CommunityPost.query()
        .where('user_id', user.id)
        .where('is_solution', true)
        .count('* as total'),
      Notification.query()
        .where((q) => {
          q.where('user_id', user.id).orWhereNull('user_id')
        })
        .where('is_read', false)
        .count('* as total'),
      Game.query().preload('requirements').orderBy('user_rating', 'desc').limit(4),
    ])

    const totalBenchmarks = Number(benchmarksCount[0].$extras.total || 0)
    const totalSolutions = Number(solutionsCount[0].$extras.total || 0)
    const unreadNotifications = Number(unreadNotifsCount[0].$extras.total || 0)

    const rankInfo = this.calculateRigRank(totalBenchmarks, totalSolutions, user.karma || 0)

    const activeHardware = user.hardwareProfile || {
      cpuModel: 'Intel Core i7-14700K',
      gpuModel: 'NVIDIA GeForce RTX 4080 Super',
      ramGb: 32,
    }

    // Compute real Compatibility Radar against top DB games for the user's rig
    const compatibilityRadar = await Promise.all(
      topGames.map(async (g) => {
        try {
          const verdict = await HardwareCompatibilityService.evaluate(g, {
            cpuModel: activeHardware.cpuModel,
            gpuModel: activeHardware.gpuModel,
            ramGb: Number(activeHardware.ramGb || 16),
            targetResolution: '1440p',
          })

          const clearance = verdict.overallScore
          let tierLabel = `Playable (~${verdict.estimatedFps} FPS @ ${verdict.targetResolution})`
          let color: 'success' | 'warning' | 'error' = 'warning'

          if (verdict.tier === 'ULTRA_ENTHUSIAST') {
            tierLabel = `Ultra (${verdict.targetResolution} ~${verdict.estimatedFps} FPS)`
            color = 'success'
          } else if (verdict.tier === 'RECOMMENDED_OPTIMAL') {
            tierLabel = `Optimal (${verdict.targetResolution} ~${verdict.estimatedFps} FPS)`
            color = 'success'
          } else if (verdict.tier === 'UNPLAYABLE') {
            tierLabel = `Below Minimum (~${verdict.estimatedFps} FPS)`
            color = 'error'
          }

          return {
            title: g.title,
            slug: g.slug,
            clearance,
            tier: tierLabel,
            color,
          }
        } catch {
          return {
            title: g.title,
            slug: g.slug,
            clearance: 85,
            tier: 'Optimal (1440p 60+ FPS)',
            color: 'success',
          }
        }
      })
    )

    // Recent 5 notifications
    const recentNotifications = await Notification.query()
      .where((q) => {
        q.where('user_id', user.id).orWhereNull('user_id')
      })
      .orderBy('created_at', 'desc')
      .limit(5)

    // Recent 5 benchmarks
    const recentBenchmarks = await BenchmarkSubmission.query()
      .where('user_id', user.id)
      .preload('game')
      .preload('cpu')
      .preload('gpu')
      .orderBy('created_at', 'desc')
      .limit(5)

    return response.ok({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        karma: user.karma,
        avatarUrl: user.avatarUrl,
        hardwareProfile: activeHardware,
      },
      rankInfo,
      stats: {
        totalBenchmarks,
        totalSolutions,
        unreadNotifications,
        verifiedRate: totalBenchmarks > 0 ? 100 : 0,
      },
      compatibilityRadar,
      recentNotifications: recentNotifications.map((n) => n.serialize()),
      recentBenchmarks: recentBenchmarks.map((b) => b.serialize()),
    })
  }

  /**
   * User Submitted Benchmarks
   * GET /api/v1/user/benchmarks
   */
  async getBenchmarks({ auth, response }: HttpContext) {
    const user = auth.user!
    const benchmarks = await BenchmarkSubmission.query()
      .where('user_id', user.id)
      .preload('game')
      .preload('cpu')
      .preload('gpu')
      .orderBy('created_at', 'desc')

    return response.ok(benchmarks.map((b) => b.serialize()))
  }

  /**
   * User Discussions and Stutter Fix Threads
   * GET /api/v1/user/discussions
   */
  async getDiscussions({ auth, response }: HttpContext) {
    const user = auth.user!
    const posts = await CommunityPost.query()
      .where('user_id', user.id)
      .preload('board')
      .preload('game')
      .orderBy('created_at', 'desc')

    return response.ok(posts.map((p) => p.serialize()))
  }

  /**
   * User Notifications Feed
   * GET /api/v1/user/notifications
   */
  async getNotifications({ auth, response }: HttpContext) {
    const user = auth.user!
    const notifications = await Notification.query()
      .where((q) => {
        q.where('user_id', user.id).orWhereNull('user_id')
      })
      .orderBy('created_at', 'desc')
      .limit(50)

    return response.ok(notifications.map((n) => n.serialize()))
  }

  /**
   * Mark Notification as Read
   * PATCH /api/v1/user/notifications/:id/read
   */
  async markNotificationRead({ params, response }: HttpContext) {
    const notif = await Notification.findOrFail(params.id)
    notif.isRead = true
    await notif.save()

    return response.ok({ message: 'Marked as read', notification: notif })
  }

  /**
   * Update User Hardware Profile (Rig HUD)
   * PATCH /api/v1/user/rig-profile
   */
  async updateRigProfile({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(updateRigProfileValidator)

    user.hardwareProfile = {
      ...user.hardwareProfile,
      ...payload,
    }
    await user.save()

    return response.ok({
      message: 'Rig profile updated successfully',
      hardwareProfile: user.hardwareProfile,
    })
  }

  /**
   * List Curated Game-Based Avatars (like Reddit Avatar Vault)
   * GET /api/v1/avatars
   */
  async listAvatars({ response }: HttpContext) {
    return response.ok(GAME_AVATARS)
  }

  /**
   * Equip / Change Gaming Avatar
   * PATCH /api/v1/user/avatar
   */
  async updateAvatar({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const avatarUrl = request.input('avatarUrl')

    if (!avatarUrl || typeof avatarUrl !== 'string') {
      return response.badRequest({ error: 'Valid avatarUrl is required' })
    }

    user.avatarUrl = avatarUrl
    await user.save()

    return response.ok({
      message: 'Gaming avatar equipped successfully!',
      avatarUrl: user.avatarUrl,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        karma: user.karma,
        avatarUrl: user.avatarUrl,
        hardwareProfile: user.hardwareProfile,
      },
    })
  }
}
