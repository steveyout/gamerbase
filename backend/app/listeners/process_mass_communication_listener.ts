import MassCommunicationDispatched from '#events/mass_communication_dispatched'
import { queueService } from '#services/queue_service'

export default class ProcessMassCommunicationListener {
  async handle(event: MassCommunicationDispatched) {
    console.log(
      `[Event: communication:dispatched] Enqueuing Mass Communication Campaign #${event.campaignId} via BullMQ`
    )
    await queueService.queueMassCommunicationCampaign(event.campaignId, event.actorEmail)
  }
}
