import env from '#start/env'
import { defineConfig, transports } from '@adonisjs/mail'

const smtpHost = env.get('SMTP_HOST') || 'smtp-relay.brevo.com'
const smtpPort = Number(env.get('SMTP_PORT') || 587)
const smtpUser = env.get('SMTP_USERNAME') || ''
const smtpPass = env.get('SMTP_PASSWORD') || ''
const isLocalSmtp = smtpHost === '127.0.0.1' || smtpHost === 'localhost'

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
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      ignoreTLS: isLocalSmtp && smtpPort === 25,
      tls: {
        rejectUnauthorized: !isLocalSmtp,
      },
      ...(smtpUser && smtpPass
        ? {
            auth: {
              type: 'login' as const,
              user: smtpUser,
              pass: smtpPass,
            },
          }
        : {}),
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
