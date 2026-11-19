import ThreadSubscription from '#models/thread_subscription'
import hash from '@adonisjs/core/services/hash'
import type { HttpContext } from '@adonisjs/core/http'
import BenchmarkSubmission from '#models/benchmark_submission'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import Notification from '#models/notification'
import Game from '#models/game'
import { HardwareCompatibilityService } from '#services/hardware_compatibility_service'
import { rigRanksService } from '#services/rig_ranks_service'
import { updateRigProfileValidator } from '#validators/user_portal_validator'
import { GAME_AVATARS } from '../constants/game_avatars.js'

export default class UserPortalController {
  /**
   * Helper to calculate Contributor Score & Gamer Rig Rank Tier
   */
  private calculateRigRank(
    benchmarksCount: number,
    solutionsCount: number,
    postsCount: number,
    commentsCount: number,
    karma: number
  ) {
    const rank = rigRanksService.calculateUserRank(
      benchmarksCount,
      solutionsCount,
      postsCount,
      commentsCount,
      karma
    )
    return {
      score: rank.points,
      rankTier: rank.rankTier,
      rankKey: rank.rankKey,
      rankBadge: rank.rankBadge,
      rankColor: rank.rankColor,
      nextTier: rank.nextTier || 'Apex Silicon God',
      nextTierThreshold: rank.nextTierThreshold || 50000,
      progressPercent: rank.progressPercent,
    }
  }

  /**
   * User Intelligence & Rig HUD Overview
   * GET /api/v1/user/overview
   */
  async getOverview({ auth, response }: HttpContext) {
    const user = auth.user!

    const [benchmarksCount, solutionsCount, postsCount, commentsCount, unreadNotifsCount, topGames] = await Promise.all([
      BenchmarkSubmission.query().where('user_id', user.id).count('* as total'),
      CommunityPost.query()
        .where('user_id', user.id)
        .where('is_solution', true)
        .count('* as total'),
      CommunityPost.query().where('user_id', user.id).count('* as total'),
      CommunityComment.query().where('user_id', user.id).count('* as total'),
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
    const totalPosts = Number(postsCount[0].$extras.total || 0)
    const totalComments = Number(commentsCount[0].$extras.total || 0)
    const unreadNotifications = Number(unreadNotifsCount[0].$extras.total || 0)

    const rankInfo = this.calculateRigRank(
      totalBenchmarks,
      totalSolutions,
      totalPosts,
      totalComments,
      user.karma || 0
    )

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
  async getPublicNotifications({ response }: HttpContext) {
    const notifications = await Notification.query().whereNull('user_id').orderBy('created_at', 'desc').limit(40)
    return response.ok(notifications.map((n) => n.serialize()))
  }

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

  /**
   * Update Profile Details (Full Name, Bio, Avatar, Hardware)
   * PATCH /api/v1/user/profile
   */
  async updateProfile({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const { fullName, bio, avatarUrl, hardwareProfile } = request.only([
      'fullName',
      'bio',
      'avatarUrl',
      'hardwareProfile',
    ])

    if (fullName && typeof fullName === 'string' && fullName.trim().length >= 2) {
      user.fullName = fullName.trim()
    }

    if (typeof bio === 'string') {
      user.bio = bio.trim()
    }

    if (avatarUrl && typeof avatarUrl === 'string') {
      user.avatarUrl = avatarUrl.trim()
    }

    if (hardwareProfile && typeof hardwareProfile === 'object') {
      user.hardwareProfile = {
        ...(user.hardwareProfile || {}),
        ...hardwareProfile,
        updatedAt: new Date().toISOString(),
      }
    }

    await user.save()

    return response.ok({
      message: 'Gamer profile updated successfully!',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        karma: user.karma,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        hardwareProfile: user.hardwareProfile,
        notificationSettings: user.notificationSettings,
      },
    })
  }

  /**
   * Change User Password with Argon2 Verification
   * POST /api/v1/user/change-password
   */
  async changePassword({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const { currentPassword, newPassword, confirmPassword } = request.only([
      'currentPassword',
      'newPassword',
      'confirmPassword',
    ])

    if (!currentPassword || !newPassword) {
      return response.badRequest({ error: 'Current password and new password are required' })
    }

    if (newPassword.length < 8) {
      return response.badRequest({ error: 'New password must be at least 8 characters long' })
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return response.badRequest({ error: 'New password and confirmation do not match' })
    }

    const isValid = await hash.verify(user.password, currentPassword)
    if (!isValid) {
      return response.badRequest({ error: 'Current password is incorrect' })
    }

    user.password = await hash.make(newPassword)
    await user.save()

    return response.ok({
      message: 'Password changed successfully! Your account security has been updated.',
    })
  }

  /**
   * Get User Settings & Preferences
   * GET /api/v1/user/settings
   */
  async getSettings({ auth, response }: HttpContext) {
    const user = auth.user!

    const defaultSettings = {
      emailNotifications: true,
      threadReplyAlerts: true,
      crackAlerts: true,
      benchmarkVerificationAlerts: true,
    }

    return response.ok({
      settings: user.notificationSettings || defaultSettings,
      profile: {
        fullName: user.fullName,
        email: user.email,
        bio: user.bio || '',
        avatarUrl: user.avatarUrl,
        hardwareProfile: user.hardwareProfile || {},
      },
    })
  }

  /**
   * Update User Notification Preferences
   * PUT /api/v1/user/settings
   */
  async updateSettings({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const { emailNotifications, threadReplyAlerts, crackAlerts, benchmarkVerificationAlerts } = request.all()

    user.notificationSettings = {
      ...(user.notificationSettings || {}),
      emailNotifications: Boolean(emailNotifications),
      threadReplyAlerts: Boolean(threadReplyAlerts),
      crackAlerts: Boolean(crackAlerts),
      benchmarkVerificationAlerts: Boolean(benchmarkVerificationAlerts),
    }

    await user.save()

    return response.ok({
      message: 'Notification preferences saved successfully!',
      settings: user.notificationSettings,
    })
  }

  /**
   * List Game Slugs Subscribed for PC Port Health / Performance Improvement Alerts
   * GET /api/v1/user/port-alerts
   */
  async getPortAlerts({ auth, response }: HttpContext) {
    const user = auth.user!
    const slugs = Array.isArray(user.notificationSettings?.portHealthAlertSlugs)
      ? user.notificationSettings!.portHealthAlertSlugs!
      : []
    return response.ok({ slugs })
  }

  /**
   * Toggle Subscription for PC Port Health / Performance Improvement Alerts
   * POST /api/v1/user/port-alerts/:slug
   */
  async togglePortAlert({ auth, params, response }: HttpContext) {
    const user = auth.user!
    const slug = String(params.slug || '').trim().toLowerCase()
    if (!slug) {
      return response.badRequest({ error: 'Game slug is required' })
    }

    const currentSettings = user.notificationSettings || {}
    const existing = Array.isArray(currentSettings.portHealthAlertSlugs)
      ? currentSettings.portHealthAlertSlugs.map((s) => String(s).toLowerCase())
      : []

    const hasSlug = existing.includes(slug)
    const nextSlugs = hasSlug ? existing.filter((s) => s !== slug) : [...existing, slug]

    user.notificationSettings = {
      ...currentSettings,
      portHealthAlertSlugs: nextSlugs,
    }
    await user.save()

    return response.ok({
      subscribed: !hasSlug,
      slugs: nextSlugs,
      message: !hasSlug
        ? 'Port health & patch improvement alerts enabled.'
        : 'Port health alerts disabled for this title.',
    })
  }

  /**
   * List Subscribed Community Threads
   * GET /api/v1/user/subscribed-threads
   */
  async getSubscribedThreads({ auth, response }: HttpContext) {
    const user = auth.user!

    const subscriptions = await ThreadSubscription.query()
      .where('user_id', user.id)
      .preload('post', (q) => {
        q.preload('board')
        q.preload('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'role']))
      })
      .orderBy('created_at', 'desc')

    const threads = subscriptions
      .filter((s) => s.post !== null)
      .map((s) => ({
        subscriptionId: s.id,
        subscribedAt: s.createdAt,
        post: {
          id: s.post.id,
          title: s.post.title,
          slug: s.post.slug,
          category: s.post.category,
          boardSlug: s.post.board?.slug || 'pc-gaming',
          boardName: s.post.board?.name || 'PC Gaming',
          commentsCount: s.post.commentsCount,
          upvotesCount: s.post.upvotesCount,
          isSolution: s.post.isSolution,
          createdAt: s.post.createdAt,
          author: s.post.author
            ? {
                id: s.post.author.id,
                fullName: s.post.author.fullName,
                avatarUrl: s.post.author.avatarUrl,
              }
            : null,
        },
      }))

    return response.ok({
      data: threads,
      total: threads.length,
    })
  }
}
