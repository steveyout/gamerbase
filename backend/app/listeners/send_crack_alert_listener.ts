import CrackUpdated from '#events/crack_updated'
import User from '#models/user'
import { queueService } from '#services/queue_service'

export default class SendCrackAlertListener {
  async handle(event: CrackUpdated) {
    console.log(`[SendCrackAlertListener] Caught CrackUpdated event for ${event.crack.gameTitle} (${event.crack.status}). Queuing dispatch...`)

    // Notify registered platform subscribers (e.g., admins & active gamers)
    const subscribers = await User.query()
      .whereIn('role', ['admin', 'moderator', 'user'])
      .orderBy('id', 'asc')
      .limit(5)

    if (subscribers.length === 0) {
      // Fallback notification
      await queueService.queueCrackAlertMail(
        event.crack,
        process.env.MAIL_FROM_ADDRESS || 'support@gamerbase.co',
        'GamerBase Community'
      )
      return
    }

    for (const sub of subscribers) {
      await queueService.queueCrackAlertMail(event.crack, sub.email, sub.fullName || 'Gamer')
    }
  }
}
