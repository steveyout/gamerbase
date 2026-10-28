import db from '@adonisjs/lucid/services/db'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import CommunityVote from '#models/community_vote'
import User from '#models/user'
import { socketService } from '#services/socket_service'

export interface VoteResult {
  score: number
  upvotesCount: number
  downvotesCount: number
  userVote: number // 1, -1, or 0 (neutral/retracted)
}

export class DeadlockSafeVotingService {
  /**
   * Performs an atomic, deadlock-safe vote operation on a post or comment.
   * Lock Order to prevent deadlocks:
   * 1. Upsert / Select vote record with composite key (user_id, voteable_type, voteable_id)
   * 2. Lock voteable entity (Post/Comment) with SELECT ... FOR UPDATE
   * 3. Apply atomic delta update on score & upvotes
   * 4. Update author karma in deterministic sequence
   */
  public static async vote(
    userId: number,
    voteableType: 'post' | 'comment',
    voteableId: number,
    requestedValue: 1 | -1
  ): Promise<VoteResult> {
    return await db.transaction(async (trx) => {
      // Step 1: Check existing vote in transaction
      const existingVote = await CommunityVote.query({ client: trx })
        .where('user_id', userId)
        .where('voteable_type', voteableType)
        .where('voteable_id', voteableId)
        .forUpdate()
        .first()

      let scoreDelta = 0
      let upvoteDelta = 0
      let downvoteDelta = 0
      let finalUserVote = 0

      if (!existingVote) {
        // Brand new vote
        scoreDelta = requestedValue
        if (requestedValue === 1) upvoteDelta = 1
        else downvoteDelta = 1
        finalUserVote = requestedValue

        const newVote = new CommunityVote()
        newVote.useTransaction(trx)
        newVote.fill({
          userId,
          voteableType,
          voteableId,
          value: requestedValue,
        })
        await newVote.save()
      } else if (existingVote.value === requestedValue) {
        // Toggle/Retract vote if user clicks the same arrow again
        scoreDelta = -requestedValue
        if (requestedValue === 1) upvoteDelta = -1
        else downvoteDelta = -1
        finalUserVote = 0

        existingVote.useTransaction(trx)
        await existingVote.delete()
      } else {
        // Switch vote from +1 to -1 or vice-versa (delta = 2 or -2)
        scoreDelta = requestedValue * 2
        if (requestedValue === 1) {
          upvoteDelta = 1
          downvoteDelta = -1
        } else {
          upvoteDelta = -1
          downvoteDelta = 1
        }
        finalUserVote = requestedValue

        existingVote.useTransaction(trx)
        existingVote.value = requestedValue
        await existingVote.save()
      }

      let authorId: number | null = null
      let newScore = 0
      let newUpvotes = 0
      let newDownvotes = 0

      // Step 2 & 3: Lock target entity and update counters
      if (voteableType === 'post') {
        const post = await CommunityPost.query({ client: trx })
          .where('id', voteableId)
          .forUpdate()
          .firstOrFail()

        authorId = post.userId
        newScore = post.score + scoreDelta
        newUpvotes = Math.max(0, post.upvotesCount + upvoteDelta)
        newDownvotes = Math.max(0, post.downvotesCount + downvoteDelta)

        // Compute Hacker News / Reddit gravity decaying Hot Rank
        const ageHours = Math.max(0, (Date.now() - post.createdAt.toMillis()) / (1000 * 60 * 60))
        const hotRank = (newScore - 1) / Math.pow(ageHours + 2, 1.8)

        post.useTransaction(trx)
        post.score = newScore
        post.upvotesCount = newUpvotes
        post.downvotesCount = newDownvotes
        post.hotRank = hotRank
        await post.save()

        // Broadcast real-time vote event via Socket.IO
        socketService.broadcastPostVote(post.id, {
          score: newScore,
          upvotesCount: newUpvotes,
          downvotesCount: newDownvotes,
        })
      } else {
        const comment = await CommunityComment.query({ client: trx })
          .where('id', voteableId)
          .forUpdate()
          .firstOrFail()

        authorId = comment.userId
        newScore = comment.score + scoreDelta
        newUpvotes = Math.max(0, comment.upvotesCount + upvoteDelta)
        newDownvotes = Math.max(0, comment.downvotesCount + downvoteDelta)

        comment.useTransaction(trx)
        comment.score = newScore
        comment.upvotesCount = newUpvotes
        comment.downvotesCount = newDownvotes
        await comment.save()

        // Broadcast comment update
        socketService.broadcastCommentVote(comment.id, {
          score: newScore,
          upvotesCount: newUpvotes,
          downvotesCount: newDownvotes,
        })
      }

      // Step 4: Adjust Author Karma atomically
      if (authorId && authorId !== userId && scoreDelta !== 0) {
        await User.query({ client: trx })
          .where('id', authorId)
          .increment('karma', scoreDelta)
      }

      return {
        score: newScore,
        upvotesCount: newUpvotes,
        downvotesCount: newDownvotes,
        userVote: finalUserVote,
      }
    })
  }
}
