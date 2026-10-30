import emitter from '@adonisjs/core/services/emitter'
import UserRegistered from '#events/user_registered'
import CrackUpdated from '#events/crack_updated'
import SendWelcomeMailListener from '#listeners/send_welcome_mail_listener'
import SendCrackAlertListener from '#listeners/send_crack_alert_listener'

/**
 * Register Event Listeners for Asynchronous Mail Queue Dispatch
 */
emitter.on('user:registered', [SendWelcomeMailListener, 'handle'])
emitter.on('crack:updated', [SendCrackAlertListener, 'handle'])

declare module '@adonisjs/core/types' {
  interface EventsList {
    'user:registered': UserRegistered
    'crack:updated': CrackUpdated
  }
}
