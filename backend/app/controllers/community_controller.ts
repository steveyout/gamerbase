import type { HttpContext } from '@adonisjs/core/http'
import CommunityBoard from '#models/community_board'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import CommunityVote from '#models/community_vote'
import Game from '#models/game'
import User from '#models/user'
import { DeadlockSafeVotingService } from '#services/deadlock_safe_voting_service'
import { socketService } from '#services/socket_service'
import { createPostValidator, createCommentValidator, voteValidator } from '#validators/community_validator'

export default class CommunityController {
  public async boards({ response }: HttpContext) {
    const boards = await CommunityBoard.query().orderBy('subscriber_count', 'desc')
    return response.json(boards)
  }

  public async latestDiscussions({ auth, response }: HttpContext) {
    const posts = await CommunityPost.query()
      .preload('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
      .preload('board')
      .orderBy('score', 'desc')
      .orderBy('created_at', 'desc')
      .limit(6)

    let userPostVotesMap: Record<number, number> = {}

    try {
      if (await auth.check()) {
        const currentUser = auth.user!
        const postIds = posts.map((p) => p.id)
        if (postIds.length > 0) {
          const userVotes = await CommunityVote.query()
            .where('user_id', currentUser.id)
            .where('voteable_type', 'post')
            .whereIn('voteable_id', postIds)

          for (const v of userVotes) {
            userPostVotesMap[v.voteableId] = v.value
          }
        }
      }
    } catch {}

    const postsWithUserVote = posts.map((p) => ({
      ...p.serialize(),
      userVote: userPostVotesMap[p.id] || 0,
    }))

    return response.json(postsWithUserVote)
  }

  public async boardPosts({ auth, params, request, response }: HttpContext) {
    const board = await CommunityBoard.query().where('slug', params.boardSlug).first()
    if (!board) {
      return response.status(404).json({ error: 'Board not found', board: null, posts: { data: [] } })
    }

    const sort = request.input('sort', 'hot') // 'hot', 'top', 'new'
    const page = request.input('page', 1)
    const limit = request.input('limit', 25)

    const postsQuery = CommunityPost.query()
      .where('board_id', board.id)
      .preload('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
      .preload('board')

    if (sort === 'top') {
      postsQuery.orderBy('score', 'desc')
    } else if (sort === 'new') {
      postsQuery.orderBy('created_at', 'desc')
    } else {
      postsQuery.orderBy('is_pinned', 'desc').orderBy('hot_rank', 'desc')
    }

    const posts = await postsQuery.paginate(page, limit)
    let userPostVotesMap: Record<number, number> = {}

    try {
      if (await auth.check()) {
        const currentUser = auth.user!
        const postIds = posts.all().map((p) => p.id)
        if (postIds.length > 0) {
          const userVotes = await CommunityVote.query()
            .where('user_id', currentUser.id)
            .where('voteable_type', 'post')
            .whereIn('voteable_id', postIds)

          for (const v of userVotes) {
            userPostVotesMap[v.voteableId] = v.value
          }
        }
      }
    } catch {}

    const meta = posts.getMeta()
    const dataWithUserVote = posts.all().map((p) => ({
      ...p.serialize(),
      userVote: userPostVotesMap[p.id] || 0,
    }))

    return response.json({
      board,
      posts: {
        meta,
        data: dataWithUserVote,
      },
    })
  }

  public async postDetail({ auth, params, response }: HttpContext) {
    const post = await CommunityPost.query()
      .where('slug', params.postSlug)
      .preload('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
      .preload('board')
      .first()

    if (!post) {
      return response.status(404).json({ error: 'Post not found', post: null, comments: [] })
    }

    const comments = await CommunityComment.query()
      .where('post_id', post.id)
      .preload('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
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

    return response.json({ post: serializedPost, comments: serializedComments })
  }

  /**
   * Game-specific discussions & performance tweaks
   */
  public async gameDiscussions({ params, request, response }: HttpContext) {
    const game = await Game.query().where('slug', params.gameSlug).first()
    const category = request.input('category', 'all')
    const sort = request.input('sort', 'helpful')

    const query = CommunityPost.query()
      .where((q) => {
        if (game) {
          q.where('game_id', game.id)
        } else {
          q.whereILike('slug', `%${params.gameSlug}%`).orWhereILike('title', `%${params.gameSlug}%`)
        }
      })
      .preload('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
      .preload('comments', (c) => {
        c.preload('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
          .orderBy('score', 'desc')
      })

    if (category && category !== 'all') {
      query.where('category', category)
    }

    if (sort === 'solutions') {
      query.where('is_solution', true).orderBy('helpful_reactions_count', 'desc')
    } else if (sort === 'newest') {
      query.orderBy('created_at', 'desc')
    } else {
      query.orderBy('is_solution', 'desc').orderBy('helpful_reactions_count', 'desc').orderBy('score', 'desc')
    }

    const discussions = await query.limit(30)
    return response.json({ game, discussions })
  }

  /**
   * Post a discussion or performance tip directly from a game page
   */
  public async storeGameDiscussion({ auth, params, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const game = await Game.query().where('slug', params.gameSlug).first()
    const title = request.input('title')
    const content = request.input('content')
    const category = request.input('category', 'performance')

    if (!title || !content) {
      return response.status(400).json({ error: 'Title and content are required' })
    }

    let defaultBoard = await CommunityBoard.query().first()
    if (!defaultBoard) {
      defaultBoard = await CommunityBoard.create({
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
      boardId: defaultBoard.id,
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

    await post.load('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
    await post.load('board')

    socketService.broadcastNewPost(post)

    return response.status(201).json(post)
  }

  /**
   * Gamer-style reaction (+1 Helpful Rig Fix)
   */
  public async reactHelpful({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const post = await CommunityPost.findOrFail(params.postId)

    if (post.userId === user.id) {
      return response.status(400).json({ error: 'Cannot react to your own submission' })
    }

    post.helpfulReactionsCount += 1
    post.score += 2
    await post.save()

    // Award +10 contributor karma to author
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
      helpfulReactionsCount: post.helpfulReactionsCount,
      authorRepAwarded: 10,
    })
  }

  /**
   * Top community contributors ranked by useful submissions & verified benchmarks
   */
  public async topContributors({ response }: HttpContext) {
    const users = await User.query()
      .select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile', 'created_at'])
      .withCount('benchmarks')
      .withCount('posts')
      .withCount('comments')
      .orderBy('karma', 'desc')
      .limit(10)

    const ranked = users.map((u, idx) => {
      const benchmarkCount = Number((u as any).$extras.benchmarks_count || 0)
      const postCount = Number((u as any).$extras.posts_count || 0)
      const contributorScore = (benchmarkCount * 25) + (postCount * 15) + ((u.karma || 0) * 2)

      let rankTier = 'Gamer Initiate'
      if (contributorScore >= 1000) rankTier = 'Rig Overlord'
      else if (contributorScore >= 500) rankTier = 'Silicon Master'
      else if (contributorScore >= 250) rankTier = 'Benchmark Architect'
      else if (contributorScore >= 100) rankTier = 'Telemetry Veteran'
      else if (contributorScore >= 30) rankTier = 'PC Rig Builder'

      return {
        rank: idx + 1,
        id: u.id,
        fullName: u.fullName || 'Anonymous Gamer',
        avatarUrl: u.avatarUrl,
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
    const user = auth.getUserOrFail()
    const payload = await request.validateUsing(createPostValidator)

    const board = await CommunityBoard.query().where('slug', payload.boardSlug).firstOrFail()
    const baseSlug = payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`

    const post = await CommunityPost.create({
      boardId: board.id,
      userId: user.id,
      title: payload.title,
      slug: uniqueSlug,
      content: payload.content,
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

    await post.load('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
    await post.load('board')

    socketService.broadcastNewPost(post)

    return response.status(201).json(post)
  }

  public async storeComment({ auth, params, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const post = await CommunityPost.findOrFail(params.postId)
    const payload = await request.validateUsing(createCommentValidator)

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

    post.commentsCount += 1
    await post.save()

    await comment.load('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
    socketService.broadcastNewComment(post.id, comment)

    return response.status(201).json(comment)
  }

  public async vote({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const { voteableType, voteableId, value } = await request.validateUsing(voteValidator)

    const result = await DeadlockSafeVotingService.vote(user.id, voteableType, voteableId, value)
    return response.json(result)
  }
}
