import { Server as SocketIOServer } from 'socket.io'
import type { Server as HttpServer } from 'node:http'

class SocketService {
  private io: SocketIOServer | null = null

  public init(httpServer: HttpServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
      pingTimeout: 30000,
      pingInterval: 25000,
    })

    this.io.on('connection', (socket) => {
      // Allow joining room for a specific post comments thread
      socket.on('join_post', (postId: number | string) => {
        socket.join(`post:${postId}`)
      })

      socket.on('leave_post', (postId: number | string) => {
        socket.leave(`post:${postId}`)
      })

      // Allow joining user notification room
      socket.on('authenticate_user', (userId: number | string) => {
        socket.join(`user:${userId}`)
      })
    })
  }

  public broadcastNewPost(post: any) {
    if (!this.io) return
    this.io.emit('new_post', post)
  }

  public broadcastNewComment(postId: number, comment: any) {
    if (!this.io) return
    this.io.to(`post:${postId}`).emit('new_comment', comment)
  }

  public broadcastPostVote(postId: number, data: { score: number; upvotesCount: number; downvotesCount: number }) {
    if (!this.io) return
    this.io.to(`post:${postId}`).emit('post_vote_updated', { postId, ...data })
    this.io.emit('global_post_vote_updated', { postId, ...data })
  }

  public broadcastPostReaction(postId: number, data: { helpfulReactionsCount: number; score: number }) {
    if (!this.io) return
    this.io.emit('post_reaction_updated', { postId, ...data })
  }

  public broadcastCommentVote(commentId: number, data: { score: number; upvotesCount: number; downvotesCount: number }) {
    if (!this.io) return
    this.io.emit('comment_vote_updated', { commentId, ...data })
  }

  public broadcastNewCrackSubmission(submission: any) {
    if (!this.io) return
    this.io.emit('new_crack_submission', submission)
  }

  public broadcastCrackSubmissionVote(
    submissionId: number,
    data: {
      upvotesCount: number
      downvotesCount: number
      score: number
      verificationStatus: string
      karmaAwarded?: boolean
      crack?: any
    }
  ) {
    if (!this.io) return
    this.io.emit('crack_submission_vote_updated', { submissionId, ...data })
  }

  public broadcastCrackStatusUpdated(crack: any) {
    if (!this.io) return
    this.io.emit('crack_status_updated', crack)
  }

  public dispatchNotification(
    userId: number | null,
    notification: { type: string; title: string; message: string; link?: string; data?: any }
  ) {
    if (!this.io) return
    if (userId) {
      this.io.to(`user:${userId}`).emit('notification', notification)
    } else {
      this.io.emit('notification', notification)
    }
  }
}

export const socketService = new SocketService()
