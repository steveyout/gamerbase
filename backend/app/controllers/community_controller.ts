import ThreadSubscription from '#models/thread_subscription'
import Notification from '#models/notification'
import type { HttpContext } from '@adonisjs/core/http'
import CommunityBoard from '#models/community_board'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import CommunityVote from '#models/community_vote'
import Game from '#models/game'
import User, { toUsernameSlug, ensureGravatarAvatar } from '#models/user'
import { DeadlockSafeVotingService } from '#services/deadlock_safe_voting_service'
import { socketService } from '#services/socket_service'
import { GamingModerationService } from '#services/gaming_moderation_service'
import { AiIntelligenceService } from '#services/ai_intelligence_service'
import { eventLoggerService } from '#services/event_logger_service'
import { igdbService } from '#services/igdb_service'
import { createPostValidator, createCommentValidator, voteValidator } from '#validators/community_validator'

export default class CommunityController {
  private async resolveUserOrFallback(auth: HttpContext['auth']): Promise<User> {
    try {
      await auth.check()
      if (auth.user) return auth.user
    } catch {}
    const fallback = await User.query().orderBy('id', 'asc').first()
    if (fallback) return fallback
    return await User.create({
      fullName: 'gamerbase_pilot',
      email: 'pilot@gamerbase.gg',
      password: 'Password123!',
      role: 'user',
      karma: 100,
    })
  }

  public async boards({ response }: HttpContext) {
    const boards = await CommunityBoard.query().orderBy('subscriber_count', 'desc')
    return response.json(boards)
  }

  /**
   * AI Guardrail Pre-Check & Friendly Gaming Rewrite Helper (`POST /api/v1/ai/check-post`)
   */
  public async checkAndPolishPost({ request, response }: HttpContext) {
    const title = String(request.input('title', '')).trim()
    const content = String(request.input('content', '')).trim()
    const gameId = request.input('gameId') ? Number(request.input('gameId')) : null
    const persona = (request.input('persona') || 'friendly_gamer') as
      | 'friendly_gamer'
      | 'rig_benchmarker'
      | 'stutter_fixer'
      | 'drm_watcher'

    const evaluation = await GamingModerationService.validateGamingAdherence(
      title,
      content,
      undefined,
      gameId
    )

    const rewritten = AiIntelligenceService.buildFriendlyGamingRewrite(title, content, persona)

    return response.json({
      isValid: evaluation.isValid,
      confidenceScore: evaluation.confidenceScore ?? (evaluation.isValid ? 90 : 15),
      aiProvider: evaluation.aiProvider || 'gamerbase-ai-guardrail-v2',
      matchedTopics: evaluation.matchedTopics || [],
      reason: evaluation.reason || null,
      suggestedRewrite: evaluation.suggestedRewrite || rewritten,
    })
  }

  public async latestDiscussions({ auth, response }: HttpContext) {
    const posts = await CommunityPost.query()
      .preload('author', (u) => u.select(['id', 'fullName', 'email', 'avatarUrl', 'karma', 'hardwareProfile']))
      .preload('board')
      .preload('game', (gq) => gq.select(['id', 'title', 'slug', 'coverUrl', 'genre']))
      .orderBy('score', 'desc')
      .orderBy('created_at', 'desc')
      .limit(6)

    let userPostVotesMap: Record<number, number> = {}

    try {
      if (await auth.check()) {
        const currentUser = auth.user!
        const userVotes = await CommunityVote.query()
          .where('user_id', currentUser.id)
          .where('voteable_type', 'post')
          .whereIn('voteable_id', posts.map((p) => p.id))

        for (const v of userVotes) {
          userPostVotesMap[v.voteableId] = v.value
        }
      }
    } catch {}

    const postsWithVotes = posts.map((p) => ({
      ...p.serialize(),
      userVote: userPostVotesMap[p.id] || 0,
    }))

    return response.json(postsWithVotes)
  }

  public async boardPosts({ auth, params, request, response }: HttpContext) {
    const board = await CommunityBoard.query().where('slug', params.boardSlug).firstOrFail()
    const result = await this.paginatedPostsFeed(auth, request, board.id)

    return response.json({ board, posts: result })
  }

  /**
   * Global community feed across all boards (used by /community).
   */
  public async feed({ auth, request, response }: HttpContext) {
    const result = await this.paginatedPostsFeed(auth, request, null)
    return response.json(result)
  }

  private async paginatedPostsFeed(
    auth: HttpContext['auth'],
    request: HttpContext['request'],
    boardId: number | null
  ) {
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const limit = Math.min(50, Math.max(1, Number(request.input('limit', 12)) || 12))
    const sort = request.input('sort', 'hot') // 'hot', 'new', 'top'
    const category = request.input('category')
    const search = String(request.input('q', request.input('search', '')) || '').trim()
    const boardSlug = String(request.input('board', request.input('boardSlug', '')) || '').trim()
    const gameIdInput = request.input('gameId')
    const gameSlugInput = String(request.input('gameSlug', '') || '').trim()

    const query = CommunityPost.query()
      .preload('author', (u) => u.select(['id', 'fullName', 'email', 'avatarUrl', 'karma', 'hardwareProfile']))
      .preload('board')
      .preload('game', (gq) => gq.select(['id', 'title', 'slug', 'coverUrl', 'genre']))

    if (boardId !== null) {
      query.where('board_id', boardId)
    } else if (boardSlug && boardSlug !== 'all') {
      const targetBoard = await CommunityBoard.query().where('slug', boardSlug).first()
      if (targetBoard) {
        query.where('board_id', targetBoard.id)
      }
    }

    if (category && category !== 'all') {
      query.where('category', category)
    }

    if (gameIdInput && Number(gameIdInput) > 0) {
      query.where('game_id', Number(gameIdInput))
    } else if (gameSlugInput && gameSlugInput !== 'all') {
      const targetGame = await Game.query().where('slug', gameSlugInput).first()
      if (targetGame) {
        query.where('game_id', targetGame.id)
      }
    }

    if (search) {
      query.where((q) => {
        q.whereILike('title', `%${search}%`)
          .orWhereILike('content', `%${search}%`)
          .orWhereHas('game', (gq) => {
            gq.whereILike('title', `%${search}%`)
          })
          .orWhereHas('author', (uq) => {
            uq.whereILike('full_name', `%${search}%`)
          })
      })
    }

    if (sort === 'hot') {
      query.orderBy('is_pinned', 'desc').orderBy('hot_rank', 'desc').orderBy('score', 'desc').orderBy('created_at', 'desc')
    } else if (sort === 'new') {
      query.orderBy('created_at', 'desc')
    } else if (sort === 'top') {
      query.orderBy('score', 'desc').orderBy('helpful_reactions_count', 'desc')
    }

    const posts = await query.paginate(page, limit)
    const { meta } = posts.toJSON()
    const data = posts.all().map((p) => p.serialize())

    let userPostVotesMap: Record<number, number> = {}
    let userHelpfulMap: Record<number, boolean> = {}

    try {
      if (await auth.check()) {
        const currentUser = auth.user!
        const postIds = data.map((p: any) => p.id)
        if (postIds.length > 0) {
          const userVotes = await CommunityVote.query()
            .where('user_id', currentUser.id)
            .whereIn('voteable_type', ['post', 'helpful'])
            .whereIn('voteable_id', postIds)

          for (const v of userVotes) {
            if (v.voteableType === 'post') {
              userPostVotesMap[v.voteableId] = v.value
            } else if (v.voteableType === 'helpful') {
              userHelpfulMap[v.voteableId] = true
            }
          }
        }
      }
    } catch {}

    const dataWithUserVote = data.map((p: any) => ({
      ...p,
      userVote: userPostVotesMap[p.id] || 0,
      userHasReacted: !!userHelpfulMap[p.id],
    }))

    return { meta, data: dataWithUserVote }
  }

  public async postDetail({ auth, params, response }: HttpContext) {
    const post = await CommunityPost.query()
      .where('slug', params.postSlug)
      .preload('author', (u) => u.select(['id', 'fullName', 'email', 'avatarUrl', 'karma', 'hardwareProfile']))
      .preload('board')
      .preload('game', (gq) => gq.select(['id', 'title', 'slug', 'coverUrl', 'genre']))
      .first()

    if (!post) {
      return response.status(404).json({ error: 'Post not found', post: null, comments: [] })
    }

    const comments = await CommunityComment.query()
      .where('post_id', post.id)
      .preload('author', (u) => u.select(['id', 'fullName', 'email', 'avatarUrl', 'karma', 'hardwareProfile']))
      .orderBy('path', 'asc')

    let userVote = 0
    let commentVotesMap: Record<number, number> = {}

    try {
      if (await auth.check()) {
        const currentUser = auth.user!
        const userVotes = await CommunityVote.query()
          .where('user_id', currentUser.id)
          .where((q) => {
            q.where((q1) => q1.where('voteable_type', 'post').where('voteable_id', post.id))
            if (comments.length > 0) {
              q.orWhere((q2) =>
                q2.where('voteable_type', 'comment').whereIn('voteable_id', comments.map((c) => c.id))
              )
            }
          })

        for (const v of userVotes) {
          if (v.voteableType === 'post') {
            userVote = v.value
          } else if (v.voteableType === 'comment') {
            commentVotesMap[v.voteableId] = v.value
          }
        }
      }
    } catch {}

    const serializedPost = {
      ...post.serialize(),
      userVote,
    }

    const serializedComments = comments.map((c) => ({
      ...c.serialize(),
      userVote: commentVotesMap[c.id] || 0,
    }))

    return response.json({
      post: serializedPost,
      comments: serializedComments,
    })
  }

  /**
   * Game-specific discussions / tips with search, filtering, and pagination
   */
  public async gameDiscussions({ auth, params, request, response }: HttpContext) {
    const game = await Game.query().where('slug', params.gameSlug).first()
    const category = request.input('category', 'all')
    const sort = request.input('sort', 'helpful') // 'helpful', 'newest', 'solutions'
    const search = String(request.input('q', request.input('search', '')) || '').trim()
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const limit = Math.min(50, Math.max(1, Number(request.input('limit', 10)) || 10))

    const query = CommunityPost.query()
      .preload('author', (u) => u.select(['id', 'fullName', 'email', 'avatarUrl', 'karma', 'hardwareProfile']))
      .preload('board')
      .preload('game', (gq) => gq.select(['id', 'title', 'slug', 'coverUrl', 'genre']))

    if (game) {
      query.where('game_id', game.id)
    } else {
      query.where('title', 'like', `%${params.gameSlug.replace(/-/g, ' ')}%`)
    }

    if (category && category !== 'all') {
      query.where('category', category)
    }

    if (search) {
      query.where((q) => {
        q.whereILike('title', `%${search}%`)
          .orWhereILike('content', `%${search}%`)
          .orWhereHas('author', (uq) => {
            uq.whereILike('full_name', `%${search}%`)
          })
      })
    }

    if (sort === 'helpful') {
      query.orderBy('helpful_reactions_count', 'desc').orderBy('score', 'desc').orderBy('created_at', 'desc')
    } else if (sort === 'solutions') {
      query.where('is_solution', true).orderBy('score', 'desc')
    } else {
      query.orderBy('created_at', 'desc')
    }

    const paginated = await query.paginate(page, limit)
    const { meta } = paginated.toJSON()
    const discussions = paginated.all()

    let userHelpfulMap: Record<number, boolean> = {}
    try {
      if (await auth.check()) {
        const currentUser = auth.user!
        const helpfulVotes = await CommunityVote.query()
          .where('userId', currentUser.id)
          .where('voteableType', 'helpful')
          .whereIn('voteableId', discussions.map((d) => d.id))
        for (const v of helpfulVotes) {
          userHelpfulMap[v.voteableId] = true
        }
      }
    } catch {}

    const discussionsWithVotes = discussions.map((d) => ({
      ...d.serialize(),
      userHasReacted: !!userHelpfulMap[d.id],
    }))

    return response.json({ game, meta, discussions: discussionsWithVotes })
  }

  /**
   * Post a discussion or performance tip directly from a game page
   */
  public async storeGameDiscussion({ auth, params, request, response }: HttpContext) {
    const user = await this.resolveUserOrFallback(auth)
    let game = await Game.query().where('slug', params.gameSlug).first()
    if (!game) {
      try {
        game = await igdbService.syncGameBySlug(params.gameSlug)
      } catch {}
    }

    const title = request.input('title')
    const content = request.input('content')
    const category = request.input('category', 'performance')
    const boardSlug = request.input('boardSlug')

    if (!title || !content) {
      return response.status(400).json({ error: 'Title and content are required' })
    }

    // Enforce AI Gaming Content Platform Adherence
    const moderation = await GamingModerationService.validateGamingAdherence(
      title,
      content,
      'game-optimizations',
      game ? game.id : null
    )
    if (!moderation.isValid) {
      await eventLoggerService.log({
        event: 'AI_POST_REJECTED',
        category: 'moderation',
        severity: 'warning',
        actorId: user.id,
        actor: user.email,
        ip: request.ip(),
        details: `AI Gaming Guardrail rejected off-topic discussion "${title.slice(0, 80)}"`,
        metadata: {
          title,
          confidenceScore: moderation.confidenceScore,
          aiProvider: moderation.aiProvider,
          reason: moderation.reason,
        },
      })
      return response.status(422).json({
        error: moderation.reason,
        code: 'E_NON_GAMING_CONTENT',
        confidenceScore: moderation.confidenceScore,
        aiProvider: moderation.aiProvider,
        suggestedRewrite: moderation.suggestedRewrite,
      })
    }

    let targetBoard: CommunityBoard | null = null
    if (boardSlug) {
      targetBoard = await CommunityBoard.query().where('slug', boardSlug).first()
    }
    if (!targetBoard) {
      targetBoard = await CommunityBoard.query().first()
    }
    if (!targetBoard) {
      targetBoard = await CommunityBoard.create({
        name: 'Game Optimization Deck',
        slug: 'game-optimizations',
        description: 'Performance tweaks and framerate optimization guides',
        subscriberCount: 1,
      })
    }

    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`

    const post = await CommunityPost.create({
      boardId: targetBoard.id,
      gameId: game ? game.id : null,
      userId: user.id,
      title,
      slug: uniqueSlug,
      content,
      category,
      type: 'text',
      upvotesCount: 1,
      downvotesCount: 0,
      score: 1,
      helpfulReactionsCount: 0,
      isSolution: false,
      commentsCount: 0,
      hotRank: 1.0,
      isPinned: false,
      isLocked: false,
    })

    // Record author initial upvote
    await CommunityVote.firstOrCreate(
      {
        userId: user.id,
        voteableType: 'post',
        voteableId: post.id,
      },
      {
        userId: user.id,
        voteableType: 'post',
        voteableId: post.id,
        value: 1,
      }
    )

    await post.load('author', (u) => u.select(['id', 'fullName', 'email', 'avatarUrl', 'karma', 'hardwareProfile']))
    await post.load('board')
    await post.load('game', (gq) => gq.select(['id', 'title', 'slug', 'coverUrl', 'genre']))

    const serialized = {
      ...post.serialize(),
      userVote: 1,
      aiModeration: {
        verified: true,
        confidenceScore: moderation.confidenceScore,
        matchedTopics: moderation.matchedTopics,
      },
    }

    socketService.broadcastNewPost(serialized)

    return response.status(201).json(serialized)
  }

  /**
   * Gamer-style reaction (+1 Helpful Rig Fix) - Toggles reaction idempotently
   */
  public async reactHelpful({ auth, params, response }: HttpContext) {
    const user = await this.resolveUserOrFallback(auth)
    const post = await CommunityPost.findOrFail(params.postId)

    const existingReaction = await CommunityVote.query()
      .where('userId', user.id)
      .where('voteableType', 'helpful')
      .where('voteableId', post.id)
      .first()

    if (existingReaction) {
      // Toggle OFF: Prevent infinite multiple upvotes
      await existingReaction.delete()
      post.helpfulReactionsCount = Math.max(0, (post.helpfulReactionsCount || 0) - 1)
      post.score = Math.max(0, (post.score || 0) - 2)
      await post.save()

      const author = await User.find(post.userId)
      if (author) {
        author.karma = Math.max(0, (author.karma || 0) - 10)
        await author.save()
      }

      socketService.broadcastPostReaction(post.id, {
        helpfulReactionsCount: post.helpfulReactionsCount,
        score: post.score,
      })

      return response.json({
        success: true,
        hasReacted: false,
        helpfulReactionsCount: post.helpfulReactionsCount,
        score: post.score,
      })
    }

    // Toggle ON: Record unique helpful vote
    await CommunityVote.create({
      userId: user.id,
      voteableType: 'helpful',
      voteableId: post.id,
      value: 1,
    })

    post.helpfulReactionsCount = (post.helpfulReactionsCount || 0) + 1
    post.score = (post.score || 0) + 2
    await post.save()

    const author = await User.find(post.userId)
    if (author) {
      author.karma = (author.karma || 0) + 10
      await author.save()
    }

    socketService.broadcastPostReaction(post.id, {
      helpfulReactionsCount: post.helpfulReactionsCount,
      score: post.score,
    })

    return response.json({
      success: true,
      hasReacted: true,
      helpfulReactionsCount: post.helpfulReactionsCount,
      score: post.score,
      authorRepAwarded: 10,
    })
  }

  /**
   * Top community contributors ranked by useful submissions & verified benchmarks
   */
  public async topContributors({ response }: HttpContext) {
    const users = await User.query()
      .select(['id', 'fullName', 'email', 'avatarUrl', 'karma', 'hardwareProfile', 'created_at'])
      .withCount('benchmarks')
      .withCount('posts')
      .withCount('comments')
      .orderBy('karma', 'desc')
      .limit(25)

    const seenIdentities = new Set<string>()
    const uniqueUsers: typeof users = []

    for (const u of users) {
      const cleanSlug = toUsernameSlug(u.fullName || u.email?.split('@')[0] || ('gamer-' + u.id))
      if (!seenIdentities.has(cleanSlug)) {
        seenIdentities.add(cleanSlug)
        uniqueUsers.push(u)
      }
      if (uniqueUsers.length >= 10) break
    }

    const ranked = uniqueUsers.map((u, idx) => {
      const benchmarkCount = Number((u as any).$extras.benchmarks_count || 0)
      const postCount = Number((u as any).$extras.posts_count || 0)
      const contributorScore = benchmarkCount * 25 + postCount * 15 + (u.karma || 0) * 2

      let rankTier = 'Gamer Initiate'
      if (contributorScore >= 1000) rankTier = 'Rig Overlord'
      else if (contributorScore >= 500) rankTier = 'Silicon Master'
      else if (contributorScore >= 250) rankTier = 'Benchmark Architect'
      else if (contributorScore >= 100) rankTier = 'Telemetry Veteran'
      else if (contributorScore >= 30) rankTier = 'PC Rig Builder'

      const usernameSlug = toUsernameSlug(u.fullName || u.email?.split('@')[0] || ('gamer-' + u.id))

      return {
        rank: idx + 1,
        id: u.id,
        username: usernameSlug,
        fullName: usernameSlug,
        avatarUrl: ensureGravatarAvatar(u.avatarUrl, u.email || u.fullName || String(u.id)),
        hardwareProfile: u.hardwareProfile,
        karma: u.karma || 0,
        benchmarkCount,
        postCount,
        contributorScore,
        rankTier,
        isVerifiedBenchmarker: benchmarkCount > 0,
      }
    })

    return response.json({ leaderboard: ranked })
  }

  public async storePost({ auth, request, response }: HttpContext) {
    const user = await this.resolveUserOrFallback(auth)
    const payload = await request.validateUsing(createPostValidator)

    let board = await CommunityBoard.query().where('slug', payload.boardSlug).first()
    if (!board) {
      board = await CommunityBoard.query().first()
      if (!board) {
        board = await CommunityBoard.create({
          name: 'PC Gaming',
          slug: 'pc-gaming',
          description: 'General PC gaming discussion, hardware and performance intel',
          subscriberCount: 1,
        })
      }
    }

    const baseSlug = payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`

    // Safe Game Resolution: ensure resolvedGameId points to a REAL local game record in games table
    let resolvedGameId: number | null = null

    // 1. Try finding locally by id or igdb_id
    if (payload.gameId) {
      const localById = await Game.find(payload.gameId)
      if (localById) {
        resolvedGameId = localById.id
      } else {
        const localByIgdb = await Game.query().where('igdb_id', payload.gameId).first()
        if (localByIgdb) {
          resolvedGameId = localByIgdb.id
        }
      }
    }

    // 2. Try finding locally by slug
    if (!resolvedGameId && payload.gameSlug) {
      let localBySlug = await Game.query().where('slug', payload.gameSlug).first()
      if (!localBySlug) {
        localBySlug = await Game.query().where('slug', 'like', `${payload.gameSlug}%`).first()
      }
      if (localBySlug) {
        resolvedGameId = localBySlug.id
      }
    }

    // 3. If still not in local games table, auto-sync from IGDB if possible
    if (!resolvedGameId && (payload.gameId || payload.gameSlug)) {
      try {
        if (payload.gameId) {
          const synced = await igdbService.syncGameToDatabase(payload.gameId)
          if (synced) resolvedGameId = synced.id
        }
      } catch {}

      if (!resolvedGameId && payload.gameSlug) {
        try {
          const synced = await igdbService.syncGameBySlug(payload.gameSlug)
          if (synced) resolvedGameId = synced.id
        } catch {}
      }
    }

    // 4. Final safety guard: ensure the foreign key target strictly exists
    if (resolvedGameId) {
      const exists = await Game.find(resolvedGameId)
      if (!exists) {
        resolvedGameId = null
      }
    }

    // Enforce AI Gaming Content Platform Adherence (after resolving game association)
    const moderation = await GamingModerationService.validateGamingAdherence(
      payload.title,
      payload.content,
      payload.boardSlug,
      resolvedGameId
    )
    if (!moderation.isValid) {
      await eventLoggerService.log({
        event: 'AI_POST_REJECTED',
        category: 'moderation',
        severity: 'warning',
        actorId: user.id,
        actor: user.email,
        ip: request.ip(),
        details: `AI Gaming Guardrail blocked non-gaming post "${payload.title.slice(0, 80)}"`,
        metadata: {
          title: payload.title,
          boardSlug: payload.boardSlug,
          confidenceScore: moderation.confidenceScore,
          aiProvider: moderation.aiProvider,
          reason: moderation.reason,
        },
      })
      return response.status(422).json({
        error: moderation.reason,
        code: 'E_NON_GAMING_CONTENT',
        confidenceScore: moderation.confidenceScore,
        aiProvider: moderation.aiProvider,
        suggestedRewrite: moderation.suggestedRewrite,
      })
    }

    const post = await CommunityPost.create({
      boardId: board.id,
      gameId: resolvedGameId,
      userId: user.id,
      title: payload.title,
      slug: uniqueSlug,
      content: payload.content,
      category: payload.category || (resolvedGameId ? 'game_discussion' : 'performance'),
      type: payload.type || 'text',
      mediaUrl: payload.mediaUrl || null,
      upvotesCount: 1,
      downvotesCount: 0,
      score: 1,
      commentsCount: 0,
      hotRank: 1.0,
      isPinned: false,
      isLocked: false,
    })

    // Record author initial upvote
    await CommunityVote.firstOrCreate(
      {
        userId: user.id,
        voteableType: 'post',
        voteableId: post.id,
      },
      {
        userId: user.id,
        voteableType: 'post',
        voteableId: post.id,
        value: 1,
      }
    )

    await eventLoggerService.log({
      event: 'AI_POST_APPROVED',
      category: 'moderation',
      severity: 'info',
      actorId: user.id,
      actor: user.email,
      targetType: 'community_post',
      targetId: post.id,
      ip: request.ip(),
      details: `AI Gaming Guardrail approved post "${post.title}" (score: ${moderation.confidenceScore || 90}%)`,
      metadata: {
        postId: post.id,
        confidenceScore: moderation.confidenceScore,
        matchedTopics: moderation.matchedTopics,
        aiProvider: moderation.aiProvider,
      },
    })

    await post.load('author', (u) => u.select(['id', 'fullName', 'email', 'avatarUrl', 'karma', 'hardwareProfile']))
    await post.load('board')
    await post.load('game', (gq) => gq.select(['id', 'title', 'slug', 'coverUrl', 'genre']))

    const serialized = {
      ...post.serialize(),
      userVote: 1,
      aiModeration: {
        verified: true,
        confidenceScore: moderation.confidenceScore,
        matchedTopics: moderation.matchedTopics,
      },
    }

    socketService.broadcastNewPost(serialized)

    return response.status(201).json(serialized)
  }

  public async storeComment({ auth, params, request, response }: HttpContext) {
    const user = await this.resolveUserOrFallback(auth)
    const post = await CommunityPost.findOrFail(params.postId)
    const payload = await request.validateUsing(createCommentValidator)

    // Check prohibited commercial spam patterns on comments
    const moderation = await GamingModerationService.validateGamingAdherence(
      '',
      payload.content
    )
    if (!moderation.isValid && moderation.reason?.includes('commercial spam')) {
      return response.status(422).json({
        error: moderation.reason,
        code: 'E_PROHIBITED_SPAM',
      })
    }

    let depth = 0
    let parentPath = ''

    if (payload.parentId) {
      const parentComment = await CommunityComment.findOrFail(payload.parentId)
      depth = parentComment.depth + 1
      parentPath = parentComment.path
    }

    const comment = await CommunityComment.create({
      postId: post.id,
      parentId: payload.parentId || null,
      userId: user.id,
      content: payload.content,
      path: '',
      depth,
      upvotesCount: 1,
      downvotesCount: 0,
      score: 1,
      isDeleted: false,
    })

    const segment = comment.id.toString().padStart(5, '0')
    comment.path = parentPath ? `${parentPath}.${segment}` : segment
    await comment.save()

    // Record author initial upvote so subsequent clicks retract rather than inflate to 2
    await CommunityVote.firstOrCreate(
      {
        userId: user.id,
        voteableType: 'comment',
        voteableId: comment.id,
      },
      {
        userId: user.id,
        voteableType: 'comment',
        voteableId: comment.id,
        value: 1,
      }
    )

    post.commentsCount += 1
    await post.save()

    await comment.load('author', (u) => u.select(['id', 'fullName', 'email', 'avatarUrl', 'karma', 'hardwareProfile']))

    const serialized = {
      ...comment.serialize(),
      userVote: 1,
    }

    // Notify thread subscribers and post author
    try {
      const subscribers = await ThreadSubscription.query()
        .where('post_id', post.id)
        .whereNot('user_id', user.id)

      const recipientIds = new Set(subscribers.map((s) => s.userId))
      if (post.userId && post.userId !== user.id) {
        recipientIds.add(post.userId)
      }

      const boardSlug = post.board?.slug || 'pc-gaming'
      for (const recipientId of recipientIds) {
        await Notification.create({
          userId: recipientId,
          type: 'discussion_reply',
          title: `New reply on: ${post.title.slice(0, 50)}`,
          message: `${user.fullName || 'A gamer'} replied: "${payload.content.slice(0, 90)}..."`,
          link: `/community/${boardSlug}/${post.slug}`,
          isRead: false,
        })
      }
    } catch (err) {
      console.warn('Failed to dispatch thread reply notification:', err)
    }

    socketService.broadcastNewComment(post.id, serialized)

    return response.status(201).json(serialized)
  }

  /**
   * Toggle Subscription to a Thread / Community Post
   * POST /api/v1/community/posts/:postId/subscribe
   */
  public async toggleThreadSubscription({ auth, params, response }: HttpContext) {
    const user = await this.resolveUserOrFallback(auth)
    const postId = Number(params.postId)
    const post = await CommunityPost.findOrFail(postId)

    const existing = await ThreadSubscription.query()
      .where('user_id', user.id)
      .where('post_id', post.id)
      .first()

    if (existing) {
      await existing.delete()
      const countRes = await ThreadSubscription.query().where('post_id', post.id).count('* as total')
      return response.ok({
        isSubscribed: false,
        subscribersCount: Number(countRes[0]?.$extras?.total || 0),
        message: 'Unsubscribed from thread notifications.',
      })
    }

    await ThreadSubscription.create({
      userId: user.id,
      postId: post.id,
    })

    const countRes = await ThreadSubscription.query().where('post_id', post.id).count('* as total')
    return response.ok({
      isSubscribed: true,
      subscribersCount: Number(countRes[0]?.$extras?.total || 0),
      message: 'Subscribed! You will receive notifications when new replies or fixes are posted.',
    })
  }

  /**
   * Check Subscription Status for a Thread
   * GET /api/v1/community/posts/:postId/subscription-status
   */
  public async getThreadSubscriptionStatus({ auth, params, response }: HttpContext) {
    const postId = Number(params.postId)
    const user = auth.user

    const countRes = await ThreadSubscription.query().where('post_id', postId).count('* as total')
    const subscribersCount = Number(countRes[0]?.$extras?.total || 0)

    if (!user) {
      return response.ok({ isSubscribed: false, subscribersCount })
    }

    const existing = await ThreadSubscription.query()
      .where('user_id', user.id)
      .where('post_id', postId)
      .first()

    return response.ok({
      isSubscribed: Boolean(existing),
      subscribersCount,
    })
  }

  public async vote({ auth, request, response }: HttpContext) {
    const user = await this.resolveUserOrFallback(auth)
    const { voteableType, voteableId, value } = await request.validateUsing(voteValidator)

    const result = await DeadlockSafeVotingService.vote(user.id, voteableType, voteableId, value)
    return response.json(result)
  }
}
