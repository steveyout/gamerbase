import UserRegistered from '#events/user_registered'
import { queueService } from '#services/queue_service'

export default class SendWelcomeMailListener {
  async handle(event: UserRegistered) {
    console.log(`[SendWelcomeMailListener] Caught UserRegistered event for ${event.user.email}. Queuing email job...`)
    await queueService.queueWelcomeMail(event.user)
  }
}
