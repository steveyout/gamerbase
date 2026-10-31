import { BaseEvent } from '@adonisjs/core/events'

export default class MassCommunicationDispatched extends BaseEvent {
  constructor(
    public campaignId: number,
    public actorEmail: string = 'admin@gamerbase.co'
  ) {
    super()
  }
}
