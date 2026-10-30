import env from '#start/env'
import { defineConfig, transports } from '@adonisjs/mail'

const mailConfig = defineConfig({
  default: env.get('MAIL_MAILER'),

  /**
   * The mailers object can be used to configure multiple mailers
   * each using a different transport or same transport with different
   * options.
   */
  from: {
    address: env.get('MAIL_FROM_ADDRESS'),
    name: env.get('MAIL_FROM_NAME'),
  },

  /**
   * The globals are shared with all the templates rendered using the
   * configured template engine.
   */
  globals: {
    brandName: 'GamerBase',
  },

  /**
   * The mailers object can be used to configure multiple mailers
   * each using a different transport or same transport with different
   * options.
   */
  mailers: {
    smtp: transports.smtp({
      host: env.get('SMTP_HOST') || 'smtp-relay.brevo.com',
      port: env.get('SMTP_PORT') || 587,
      secure: false, // 587 uses STARTTLS
      auth: {
        type: 'login',
        user: env.get('SMTP_USERNAME') || 'notifications@gamerbase.co',
        pass: env.get('SMTP_PASSWORD') || '',
      },
    }),

    brevo: transports.brevo({
      key: env.get('BREVO_API_KEY') || '',
      baseUrl: 'https://api.brevo.com/v3',
    }),
  },
})

export default mailConfig

declare module '@adonisjs/mail/types' {
  export interface MailersList extends InferMailers<typeof mailConfig> {}
}
