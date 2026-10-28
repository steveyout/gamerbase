import { Queue, Worker } from 'bullmq'
import { bullmqConfig } from '#config/bullmq'
import { BenchmarkAggregatorService } from '#services/benchmark_aggregator_service'
import { socketService } from '#services/socket_service'

class QueueService {
  public gameSyncQueue: Queue | null = null
  public benchmarkQueue: Queue | null = null
  public notificationQueue: Queue | null = null

  constructor() {
    this.initQueues()
  }

  private initQueues() {
    try {
      this.gameSyncQueue = new Queue('game-sync', bullmqConfig)
      this.benchmarkQueue = new Queue('benchmark-metrics', bullmqConfig)
      this.notificationQueue = new Queue('notifications', bullmqConfig)

      // Initialize background worker for benchmark aggregation
      new Worker(
        'benchmark-metrics',
        async (job) => {
          const { gameId } = job.data
          if (gameId) {
            await BenchmarkAggregatorService.getAggregatesForGame(gameId)
          }
        },
        bullmqConfig
      ).on('error', () => {
        // Suppress unhandled connection errors in worker when redis is offline
      })

      // Worker for dispatching notifications
      new Worker(
        'notifications',
        async (job) => {
          const { userId, notification } = job.data
          if (userId && notification) {
            socketService.dispatchNotification(userId, notification)
          }
        },
        bullmqConfig
      ).on('error', () => {})
    } catch {
      // Graceful fallback when Redis is not running locally
    }
  }

  public async dispatchBenchmarkAggregation(gameId: number) {
    if (this.benchmarkQueue) {
      try {
        await this.benchmarkQueue.add('aggregate-game', { gameId })
        return
      } catch {
        // fallback to direct execution
      }
    }
    // Direct sync fallback
    await BenchmarkAggregatorService.getAggregatesForGame(gameId)
  }

  public async dispatchNotification(userId: number, notification: any) {
    if (this.notificationQueue) {
      try {
        await this.notificationQueue.add('dispatch-user-notification', { userId, notification })
        return
      } catch {
        // fallback
      }
    }
    socketService.dispatchNotification(userId, notification)
  }
}

export const queueService = new QueueService()
