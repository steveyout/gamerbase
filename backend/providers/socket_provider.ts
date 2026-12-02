import type { ApplicationService } from '@adonisjs/core/types'
import { socketService } from '#services/socket_service'
import { aiCronSchedulerService } from '#services/ai_cron_scheduler_service'
import { redisService } from '#services/redis_service'
import { queueService } from '#services/queue_service'

export default class SocketProvider {
  constructor(protected app: ApplicationService) {}

  public async ready() {
    if (this.app.getEnvironment() === 'web') {
      const server = await this.app.container.make('server')
      const nodeServer = server.getNodeServer()
      if (nodeServer) {
        socketService.init(nodeServer)
      }
      aiCronSchedulerService.init()
    }
  }

  public async shutdown() {
    aiCronSchedulerService.stop()
    await queueService.close()
    redisService.disconnect()
  }
}
