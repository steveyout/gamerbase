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

  public broadcastNewComment(postId: number, comment: any) {
    if (!this.io) return
    this.io.to(`post:${postId}`).emit('new_comment', comment)
  }

  public broadcastPostVote(postId: number, data: { score: number; upvotesCount: number; downvotesCount: number }) {
    if (!this.io) return
    this.io.to(`post:${postId}`).emit('post_vote_updated', { postId, ...data })
    this.io.emit('global_post_vote_updated', { postId, ...data })
  }

  public broadcastCommentVote(commentId: number, data: { score: number; upvotesCount: number; downvotesCount: number }) {
    if (!this.io) return
    this.io.emit('comment_vote_updated', { commentId, ...data })
  }

  public dispatchNotification(userId: number, notification: { type: string; title: string; message: string; data?: any }) {
    if (!this.io) return
    this.io.to(`user:${userId}`).emit('notification', notification)
  }
}

export const socketService = new SocketService()
