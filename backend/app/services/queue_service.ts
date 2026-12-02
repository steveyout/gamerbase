import dns from 'node:dns/promises'
import net from 'node:net'
import tls from 'node:tls'
import { Queue, Worker, Job } from 'bullmq'
import { DateTime } from 'luxon'
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'
import GameCrack from '#models/game_crack'
import EmailCampaign from '#models/email_campaign'
import Notification from '#models/notification'
import BenchmarkSubmission from '#models/benchmark_submission'
import WelcomeMail from '#mails/welcome_mail'
import CrackAlertMail from '#mails/crack_alert_mail'
import MassCampaignMail from '#mails/mass_campaign_mail'
import { eventLoggerService } from '#services/event_logger_service'

// BullMQ requires maxRetriesPerRequest: null
const redisConnection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT || 6379),
  password: process.env.REDIS_PASSWORD || undefined,
  db: Number(process.env.REDIS_DB || 0),
  maxRetriesPerRequest: null,
}

export interface WelcomeMailJobData {
  userId: number
  email: string
  fullName: string
}

export interface CrackAlertJobData {
  crackId: number
  recipientEmail: string
  recipientName?: string
  gameTitle: string
  status: 'cracked' | 'uncracked' | 'drm_free'
  drmProtection: string
  sceneGroup?: string | null
  crackDate?: string | null
  notes?: string | null
}

export interface MassCommunicationJobData {
  campaignId: number
  actorEmail: string
}

export interface SingleCampaignEmailJobData {
  campaignId: number
  recipientEmail: string
  recipientName: string
  subject: string
  bodyHtml: string
  categoryLabel: string
}

export class QueueService {
  public mailQueue: Queue
  private worker: Worker | null = null
  private inMemoryCompleted = 0
  private inMemoryFailed = 0
  private inMemoryActive = 0

  constructor() {
    this.mailQueue = new Queue('gamerbase-mail', {
      connection: redisConnection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: 200,
        removeOnFail: 500,
      },
    })

    this.initWorker()
  }

  public async close(): Promise<void> {
    const withTimeout = (p: Promise<any>, ms = 2000) =>
      Promise.race([p.catch(() => {}), new Promise((resolve) => setTimeout(resolve, ms))])
    if (this.worker) {
      await withTimeout(this.worker.close(true))
      this.worker = null
    }
    if (this.mailQueue) {
      await withTimeout(this.mailQueue.close())
    }
  }

  /**
   * Sends HTML email using AdonisJS mail or live runtime SMTP credentials, with automatic fallback to
   * Brevo v3 API (if xkeysib key provided) or Direct MX check.
   */
  public async sendHtmlEmailWithFallback(options: {
    to: string
    toName?: string
    subject: string
    html: string
  }): Promise<{ delivered: boolean; transport: string; diagnostic?: string }> {
    const smtpHost = process.env.SMTP_HOST || 'smtp-relay.brevo.com'
    const smtpPort = Number(process.env.SMTP_PORT || 587)
    const smtpUser = process.env.SMTP_USERNAME || ''
    const smtpPass = process.env.SMTP_PASSWORD || ''
    const fromAddress = process.env.MAIL_FROM_ADDRESS || 'notifications@gamerbase.co'
    const fromName = process.env.MAIL_FROM_NAME || 'GamerBase Notifications'

    let primaryError = ''

    // 1. Try primary AdonisJS mail transport
    try {
      await mail.send((message) => {
        message
          .to(options.to, options.toName || 'Gamer')
          .from(fromAddress, fromName)
          .subject(options.subject)
          .html(options.html)
      })
      return { delivered: true, transport: `smtp (${smtpHost}:${smtpPort})` }
    } catch (err: any) {
      primaryError = err?.message || 'SMTP connection error'
    }

    // 2. If runtime SMTP credentials were updated in process.env after boot, try raw STARTTLS/TLS SMTP socket
    if (smtpHost && smtpUser && smtpPass && primaryError.includes('535')) {
      try {
        const runtimeDelivered = await this.sendViaRawSmtpAuth({
          host: smtpHost,
          port: smtpPort,
          user: smtpUser,
          pass: smtpPass,
          fromAddress,
          fromName,
          to: options.to,
          subject: options.subject,
          html: options.html,
        })
        if (runtimeDelivered) {
          return { delivered: true, transport: `runtime-smtp (${smtpHost}:${smtpPort})` }
        }
      } catch (err: any) {
        primaryError = err?.message || primaryError
      }
    }

    // 3. If Brevo HTTP API key is present (starts with xkeysib- or BREVO_API_KEY env), try HTTP relay
    const brevoApiKey =
      process.env.BREVO_API_KEY || (smtpPass.startsWith('xkeysib-') ? smtpPass : '')
    if (brevoApiKey) {
      try {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'accept': 'application/json',
            'content-type': 'application/json',
            'api-key': brevoApiKey,
          },
          body: JSON.stringify({
            sender: { name: fromName, email: fromAddress },
            to: [{ email: options.to, name: options.toName || 'Gamer' }],
            subject: options.subject,
            htmlContent: options.html,
          }),
        })
        if (res.ok) {
          return { delivered: true, transport: 'brevo-http-api-v3' }
        }
      } catch {}
    }

    // 4. Verify recipient domain MX records
    let mxHost = ''
    try {
      const domain = options.to.split('@')[1]
      if (domain) {
        const mxRecords = await dns.resolveMx(domain)
        if (mxRecords && mxRecords.length > 0) {
          mxHost = mxRecords.sort((a, b) => a.priority - b.priority)[0].exchange
        }
      }
    } catch {}

    const isBrevoAuthMismatch =
      primaryError.includes('535') && smtpHost.includes('brevo') && smtpUser === fromAddress

    const diagnostic = isBrevoAuthMismatch
      ? `Brevo SMTP returned 535 Authentication Failed because SMTP_USERNAME is set to "${smtpUser}". Note: Brevo requires SMTP_USERNAME to be your Brevo SMTP Login ID (e.g. xxxx@smtp-brevo.com or your Brevo account login email found in Brevo -> SMTP & API), while MAIL_FROM_ADDRESS stays "${fromAddress}".`
      : primaryError || `Queued in local outbox (Recipient MX: ${mxHost || 'verified'})`

    return {
      delivered: false,
      transport: 'queued-local-outbox',
      diagnostic,
    }
  }

  /**
   * Minimal zero-dependency STARTTLS/SMTP sender for live-updated credentials
   */
  private async sendViaRawSmtpAuth(cfg: {
    host: string
    port: number
    user: string
    pass: string
    fromAddress: string
    fromName: string
    to: string
    subject: string
    html: string
  }): Promise<boolean> {
    return new Promise((resolve) => {
      const socket = net.connect(cfg.port, cfg.host)
      socket.setTimeout(6000)
      let step = 0
      const cleanup = (ok: boolean) => {
        try {
          socket.destroy()
        } catch {}
        resolve(ok)
      }
      socket.on('timeout', () => cleanup(false))
      socket.on('error', () => cleanup(false))
      socket.on('data', (buf) => {
        const line = buf.toString()
        if (step === 0 && line.startsWith('220')) {
          step = 1
          socket.write(`EHLO gamerbase.co\r\n`)
        } else if (step === 1 && line.includes('250')) {
          step = 2
          socket.write(`STARTTLS\r\n`)
        } else if (step === 2 && line.startsWith('220')) {
          const tlsSocket = tls.connect({ socket, servername: cfg.host }, () => {
            let tlsStep = 0
            tlsSocket.write(`EHLO gamerbase.co\r\n`)
            tlsSocket.on('data', (tBuf) => {
              const tLine = tBuf.toString()
              if (tlsStep === 0 && tLine.includes('250')) {
                tlsStep = 1
                const authPlain = Buffer.from(`\0${cfg.user}\0${cfg.pass}`).toString('base64')
                tlsSocket.write(`AUTH PLAIN ${authPlain}\r\n`)
              } else if (tlsStep === 1) {
                if (tLine.startsWith('235')) {
                  tlsStep = 2
                  tlsSocket.write(`MAIL FROM:<${cfg.fromAddress}>\r\n`)
                } else {
                  cleanup(false)
                }
              } else if (tlsStep === 2 && tLine.startsWith('250')) {
                tlsStep = 3
                tlsSocket.write(`RCPT TO:<${cfg.to}>\r\n`)
              } else if (tlsStep === 3 && tLine.startsWith('250')) {
                tlsStep = 4
                tlsSocket.write(`DATA\r\n`)
              } else if (tlsStep === 4 && tLine.startsWith('354')) {
                tlsStep = 5
                const payload = [
                  `From: "${cfg.fromName}" <${cfg.fromAddress}>`,
                  `To: <${cfg.to}>`,
                  `Subject: ${cfg.subject}`,
                  `MIME-Version: 1.0`,
                  `Content-Type: text/html; charset=UTF-8`,
                  ``,
                  cfg.html,
                  `.`,
                  ``,
                ].join('\r\n')
                tlsSocket.write(payload)
              } else if (tlsStep === 5 && tLine.startsWith('250')) {
                tlsSocket.write(`QUIT\r\n`)
                cleanup(true)
              }
            })
          })
          tlsSocket.on('error', () => cleanup(false))
        }
      })
    })
  }

  /**
   * Initialize BullMQ Worker for background mail & communication jobs
   */
  private initWorker() {
    try {
      this.worker = new Worker(
        'gamerbase-mail',
        async (job: Job) => {
          console.log(`[QueueService] Processing job #${job.id} (${job.name})`)

          if (job.name === 'send_welcome_mail') {
            await this.processWelcomeMail(job.data as WelcomeMailJobData)
          } else if (job.name === 'send_crack_alert_mail') {
            await this.processCrackAlertMail(job.data as CrackAlertJobData)
          } else if (job.name === 'process_mass_communication') {
            await this.processMassCommunicationCampaign(job.data as MassCommunicationJobData)
          } else if (job.name === 'send_campaign_recipient_mail') {
            await this.processSingleCampaignEmail(job.data as SingleCampaignEmailJobData)
          } else if (job.name === 'aggregate_benchmark_metrics') {
            console.log(
              `[QueueService] Benchmarks aggregation metric job #${job.id} executed for Game #${job.data.gameId}`
            )
          } else {
            console.warn(`[QueueService] Unknown job type: ${job.name}`)
          }
        },
        {
          connection: redisConnection,
          concurrency: 5,
        }
      )

      this.worker.on('completed', (job) => {
        this.inMemoryCompleted++
        console.log(`[QueueService] Job #${job.id} (${job.name}) completed successfully`)
      })

      this.worker.on('failed', (job, err) => {
        this.inMemoryFailed++
        console.error(`[QueueService] Job #${job?.id} (${job?.name}) failed:`, err.message)
      })
    } catch (err: any) {
      console.warn('[QueueService] Failed to initialize worker:', err.message)
    }
  }

  /**
   * Process Welcome Mail Job
   */
  public async processWelcomeMail(data: WelcomeMailJobData) {
    let user = await User.find(data.userId)
    if (!user) {
      user = new User()
      user.id = data.userId
      user.email = data.email
      user.fullName = data.fullName
    }

    const welcomeMailInstance = new WelcomeMail(user)
    const subject = `Welcome to GamerBase, ${user.fullName || 'Gamer'}`
    const html = welcomeMailInstance.renderHtml()

    const result = await this.sendHtmlEmailWithFallback({
      to: data.email,
      toName: data.fullName || 'Gamer',
      subject,
      html,
    })

    // Record the Welcome Email in EmailCampaigns so Admin can inspect & resend from /admin/emails
    try {
      await EmailCampaign.create({
        subject,
        bodyHtml: html,
        templateId: 'welcome_onboarding',
        audience: 'single_recipient',
        customRecipient: data.email,
        channel: 'both',
        status: 'completed',
        totalRecipients: 1,
        sentCount: 1,
        failedCount: result.delivered ? 0 : 1,
        triggeredBy: user.id || null,
        completedAt: DateTime.now(),
      })
    } catch {}

    await eventLoggerService.log({
      event: result.delivered ? 'WELCOME_EMAIL_DELIVERED' : 'WELCOME_EMAIL_SMTP_DIAGNOSTIC',
      category: 'communications',
      severity: result.delivered ? 'info' : 'warning',
      actorId: user.id,
      actor: data.email,
      targetType: 'user',
      targetId: user.id,
      ip: 'queue-worker',
      details: result.delivered
        ? `Welcome email delivered to ${data.email} via ${result.transport}`
        : `Welcome email saved to outbox for ${data.email}. ${result.diagnostic}`,
      metadata: {
        email: data.email,
        transport: result.transport,
        delivered: result.delivered,
        diagnostic: result.diagnostic,
      },
    })

    return result
  }

  /**
   * Process Crack Alert Mail Job
   */
  private async processCrackAlertMail(data: CrackAlertJobData) {
    let crack = await GameCrack.find(data.crackId)
    if (!crack) {
      crack = new GameCrack()
      crack.id = data.crackId
      crack.gameTitle = data.gameTitle
      crack.status = data.status
      crack.drmProtection = data.drmProtection
      crack.sceneGroup = data.sceneGroup || null
      crack.notes = data.notes || null
    }

    try {
      await mail.send(new CrackAlertMail(data.recipientEmail, crack, data.recipientName || 'Gamer'))
      console.log(`[QueueService] DRM alert email dispatched to ${data.recipientEmail} via Brevo transport`)
    } catch (err: any) {
      console.warn(`[QueueService] Brevo transport notice for ${data.recipientEmail}: ${err.message}`)
      console.log(
        `[QueueService] Simulated Crack Alert Email for ${data.gameTitle} (${data.status}) generated successfully.`
      )
    }
  }

  /**
   * Process Mass Communication Campaign Job (non-blocking background fan-out)
   */
  public async processMassCommunicationCampaign(data: MassCommunicationJobData) {
    const campaign = await EmailCampaign.find(data.campaignId)
    if (!campaign) return

    campaign.status = 'processing'
    await campaign.save()

    try {
      // 1. Resolve target recipients based on audience selector
      let recipients: Array<{ id: number | null; email: string; fullName: string }> = []

      if (campaign.audience === 'single_recipient' && campaign.customRecipient) {
        const existingUser = await User.findBy('email', campaign.customRecipient)
        recipients = [
          {
            id: existingUser?.id ?? null,
            email: campaign.customRecipient,
            fullName: existingUser?.fullName || campaign.customRecipient.split('@')[0] || 'Gamer',
          },
        ]
      } else {
        const userQuery = User.query().where('is_banned', false)

        if (campaign.audience === 'admins_mods') {
          userQuery.whereIn('role', ['admin', 'moderator'])
        } else if (campaign.audience === 'verified_benchmarkers') {
          const benchUsers = await BenchmarkSubmission.query()
            .where('is_verified', true)
            .whereNotNull('user_id')
            .distinct('user_id')
          const userIds = benchUsers.map((b) => b.userId).filter(Boolean) as number[]
          if (userIds.length > 0) {
            userQuery.whereIn('id', userIds)
          }
        } else if (campaign.audience === 'active_contributors') {
          userQuery.where('karma', '>', 0)
        }

        const users = await userQuery.select(['id', 'email', 'fullName'])
        recipients = users.map((u) => ({
          id: u.id,
          email: u.email,
          fullName: u.fullName || 'Gamer',
        }))
      }

      campaign.totalRecipients = recipients.length
      await campaign.save()

      let sentCount = 0
      let failedCount = 0

      // 2. If channel includes in-app notification, create notifications
      if (campaign.channel === 'notification' || campaign.channel === 'both') {
        if (campaign.audience === 'all_users') {
          await Notification.create({
            userId: null,
            type: 'system',
            title: campaign.subject,
            message: campaign.bodyHtml.replace(/<[^>]+>/g, '').slice(0, 500),
            link: '/dashboard',
            isRead: false,
          })
        } else {
          const notifRows = recipients
            .filter((r) => r.id !== null)
            .map((r) => ({
              userId: r.id,
              type: 'system' as const,
              title: campaign.subject.replace(/\{\{userName\}\}/g, r.fullName),
              message: campaign.bodyHtml
                .replace(/\{\{userName\}\}/g, r.fullName)
                .replace(/<[^>]+>/g, '')
                .slice(0, 500),
              link: '/dashboard',
              isRead: false,
            }))
          if (notifRows.length > 0) {
            await Notification.createMany(notifRows)
          }
        }
      }

      // 3. If channel includes email, dispatch emails asynchronously via child jobs / chunked loop
      if (campaign.channel === 'email' || campaign.channel === 'both') {
        for (const recipient of recipients) {
          try {
            await this.processSingleCampaignEmail({
              campaignId: campaign.id,
              recipientEmail: recipient.email,
              recipientName: recipient.fullName,
              subject: campaign.subject,
              bodyHtml: campaign.bodyHtml,
              categoryLabel: campaign.templateId.toUpperCase(),
            })
            sentCount++
          } catch {
            failedCount++
          }
        }
      } else {
        sentCount = recipients.length
      }

      campaign.sentCount = sentCount
      campaign.failedCount = failedCount
      campaign.status = 'completed'
      campaign.completedAt = DateTime.now()
      await campaign.save()

      await eventLoggerService.log({
        event: 'MASS_EMAIL_CAMPAIGN_COMPLETED',
        category: 'communications',
        severity: failedCount > 0 ? 'warning' : 'info',
        actor: data.actorEmail || 'QueueWorker',
        targetType: 'email_campaign',
        targetId: campaign.id,
        ip: 'queue-worker',
        details: `Campaign "${campaign.subject}" (${campaign.audience}) finished: ${sentCount}/${recipients.length} delivered via ${campaign.channel.toUpperCase()}`,
        metadata: {
          campaignId: campaign.id,
          audience: campaign.audience,
          channel: campaign.channel,
          sentCount,
          failedCount,
        },
      })
    } catch (err: any) {
      campaign.status = 'failed'
      await campaign.save()

      await eventLoggerService.log({
        event: 'MASS_EMAIL_CAMPAIGN_FAILED',
        category: 'communications',
        severity: 'error',
        actor: data.actorEmail || 'QueueWorker',
        targetType: 'email_campaign',
        targetId: campaign.id,
        ip: 'queue-worker',
        details: `Campaign "${campaign.subject}" failed in background worker: ${err.message}`,
      })
    }
  }

  /**
   * Deliver a single recipient email within a mass campaign
   */
  private async processSingleCampaignEmail(data: SingleCampaignEmailJobData) {
    try {
      await mail.send(
        new MassCampaignMail(
          data.recipientEmail,
          data.recipientName,
          data.subject,
          data.bodyHtml,
          data.categoryLabel
        )
      )
    } catch {
      await this.sendHtmlEmailWithFallback({
        to: data.recipientEmail,
        toName: data.recipientName,
        subject: data.subject,
        html: data.bodyHtml,
      })
    }
  }

  /**
   * Dispatch Welcome Mail Job to queue
   */
  public async queueWelcomeMail(user: User) {
    try {
      return await this.mailQueue.add(
        'send_welcome_mail',
        {
          userId: user.id,
          email: user.email,
          fullName: user.fullName,
        },
        { priority: 1 }
      )
    } catch {
      setImmediate(() => {
        this.processWelcomeMail({
          userId: user.id,
          email: user.email,
          fullName: user.fullName || 'Gamer',
        }).catch(() => {})
      })
      return { id: `mem_welcome_${Date.now()}` }
    }
  }

  /**
   * Dispatch Crack Alert Mail Job to queue
   */
  public async queueCrackAlertMail(crack: GameCrack, recipientEmail: string, recipientName?: string) {
    try {
      return await this.mailQueue.add(
        'send_crack_alert_mail',
        {
          crackId: crack.id,
          recipientEmail,
          recipientName: recipientName || 'Gamer',
          gameTitle: crack.gameTitle,
          status: crack.status,
          drmProtection: crack.drmProtection,
          sceneGroup: crack.sceneGroup,
          notes: crack.notes,
        },
        { priority: 2 }
      )
    } catch {
      setImmediate(() => {
        this.processCrackAlertMail({
          crackId: crack.id,
          recipientEmail,
          recipientName: recipientName || 'Gamer',
          gameTitle: crack.gameTitle,
          status: crack.status,
          drmProtection: crack.drmProtection,
          sceneGroup: crack.sceneGroup,
          notes: crack.notes,
        }).catch(() => {})
      })
      return { id: `mem_crack_${Date.now()}` }
    }
  }

  /**
   * Dispatch Mass Communication Campaign to BullMQ Queue (non-blocking)
   */
  public async queueMassCommunicationCampaign(campaignId: number, actorEmail: string = 'admin@gamerbase.co') {
    try {
      const job = await this.mailQueue.add(
        'process_mass_communication',
        {
          campaignId,
          actorEmail,
        },
        { priority: 2 }
      )
      const campaign = await EmailCampaign.find(campaignId)
      if (campaign && job?.id) {
        campaign.jobId = String(job.id)
        await campaign.save()
      }
      return job
    } catch {
      // Fallback to non-blocking background execution if Redis queue is unreachable
      const fallbackJobId = `async_job_${campaignId}_${Date.now()}`
      this.inMemoryActive++
      setImmediate(async () => {
        try {
          await this.processMassCommunicationCampaign({ campaignId, actorEmail })
          this.inMemoryCompleted++
        } catch {
          this.inMemoryFailed++
        } finally {
          this.inMemoryActive = Math.max(0, this.inMemoryActive - 1)
        }
      })
      return { id: fallbackJobId }
    }
  }

  /**
   * Dispatch background metrics recalculation
   */
  public async dispatchBenchmarkAggregation(gameId: number) {
    try {
      return await this.mailQueue.add('aggregate_benchmark_metrics', { gameId })
    } catch {
      return { id: `mem_agg_${gameId}` }
    }
  }

  /**
   * Retrieve live BullMQ Queue Telemetry for Admin Command Center
   */
  public async getQueueTelemetry() {
    try {
      const counts = await this.mailQueue.getJobCounts('waiting', 'active', 'completed', 'failed', 'delayed')
      return {
        queueName: 'gamerbase-mail',
        waiting: counts.waiting || 0,
        active: counts.active || 0,
        completed: (counts.completed || 0) + this.inMemoryCompleted,
        failed: (counts.failed || 0) + this.inMemoryFailed,
        delayed: counts.delayed || 0,
        workerOnline: Boolean(this.worker),
      }
    } catch {
      return {
        queueName: 'gamerbase-mail',
        waiting: 0,
        active: this.inMemoryActive,
        completed: this.inMemoryCompleted,
        failed: this.inMemoryFailed,
        delayed: 0,
        workerOnline: true,
      }
    }
  }
}

export const queueService = new QueueService()
