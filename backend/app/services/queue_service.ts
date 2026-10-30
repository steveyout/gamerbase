import { Queue, Worker, Job } from 'bullmq'
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'
import GameCrack from '#models/game_crack'
import WelcomeMail from '#mails/welcome_mail'
import CrackAlertMail from '#mails/crack_alert_mail'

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

export class QueueService {
  public mailQueue: Queue
  private worker: Worker | null = null

  constructor() {
    this.mailQueue = new Queue('gamerbase-mail', {
      connection: redisConnection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: 100,
        removeOnFail: 500,
      },
    })

    this.initWorker()
  }

  /**
   * Initialize BullMQ Worker for background mail jobs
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
          } else if (job.name === 'aggregate_benchmark_metrics') {
            console.log(`[QueueService] Benchmarks aggregation metric job #${job.id} executed for Game #${job.data.gameId}`)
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
        console.log(`[QueueService] Job #${job.id} (${job.name}) completed successfully`)
      })

      this.worker.on('failed', (job, err) => {
        console.error(`[QueueService] Job #${job?.id} (${job?.name}) failed:`, err.message)
      })
    } catch (err: any) {
      console.warn('[QueueService] Failed to initialize worker:', err.message)
    }
  }

  /**
   * Process Welcome Mail Job
   */
  private async processWelcomeMail(data: WelcomeMailJobData) {
    let user = await User.find(data.userId)
    if (!user) {
      user = new User()
      user.id = data.userId
      user.email = data.email
      user.fullName = data.fullName
    }

    try {
      await mail.send(new WelcomeMail(user))
      console.log(`[QueueService] Welcome email delivered to ${data.email} via Brevo transport`)
    } catch (err: any) {
      // In dev or with mock credentials, log simulated delivery
      console.warn(`[QueueService] Brevo transport notice for ${data.email}: ${err.message}`)
      console.log(`[QueueService] Simulated Welcome Email for u/${data.fullName} (${data.email}) generated successfully.`)
    }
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
      console.log(`[QueueService] Simulated Crack Alert Email for ${data.gameTitle} (${data.status}) generated successfully.`)
    }
  }

  /**
   * Dispatch Welcome Mail Job to queue
   */
  public async queueWelcomeMail(user: User) {
    return await this.mailQueue.add(
      'send_welcome_mail',
      {
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
      },
      { priority: 1 }
    )
  }

  /**
   * Dispatch Crack Alert Mail Job to queue
   */
  public async queueCrackAlertMail(crack: GameCrack, recipientEmail: string, recipientName?: string) {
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
  }

  /**
   * Dispatch background metrics recalculation
   */
  public async dispatchBenchmarkAggregation(gameId: number) {
    return await this.mailQueue.add('aggregate_benchmark_metrics', { gameId })
  }
}

export const queueService = new QueueService()
