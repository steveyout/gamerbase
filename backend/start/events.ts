import emitter from '@adonisjs/core/services/emitter'
import UserRegistered from '#events/user_registered'
import CrackUpdated from '#events/crack_updated'
import MassCommunicationDispatched from '#events/mass_communication_dispatched'
import SendWelcomeMailListener from '#listeners/send_welcome_mail_listener'
import SendCrackAlertListener from '#listeners/send_crack_alert_listener'
import ProcessMassCommunicationListener from '#listeners/process_mass_communication_listener'

/**
 * Register Event Listeners for Asynchronous Mail & Communication Queue Dispatch
 */
emitter.on('user:registered', [SendWelcomeMailListener, 'handle'])
emitter.on('crack:updated', [SendCrackAlertListener, 'handle'])
emitter.on('communication:dispatched', [ProcessMassCommunicationListener, 'handle'])

declare module '@adonisjs/core/types' {
  interface EventsList {
    'user:registered': UserRegistered
    'crack:updated': CrackUpdated
    'communication:dispatched': MassCommunicationDispatched
  }
}
