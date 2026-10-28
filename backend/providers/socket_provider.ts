import type { ApplicationService } from '@adonisjs/core/types'
import { socketService } from '#services/socket_service'

export default class SocketProvider {
  constructor(protected app: ApplicationService) {}

  public async ready() {
    if (this.app.getEnvironment() === 'web') {
      const server = await this.app.container.make('server')
      const nodeServer = server.getNodeServer()
      if (nodeServer) {
        socketService.init(nodeServer)
      }
    }
  }
}
