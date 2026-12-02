import { igdbService } from '#services/igdb_service'
import IntelContribution from '#models/intel_contribution'
import AiScrapeCronFeed from '#models/ai_scrape_cron_feed'
import fs from 'node:fs'
import path from 'node:path'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import AdPlacement from '#models/ad_placement'
import AiScrapeJob from '#models/ai_scrape_job'
import CommunityBoard from '#models/community_board'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import CommunityVote from '#models/community_vote'
import Game from '#models/game'
import GameRequirement from '#models/game_requirement'
import GameCrack from '#models/game_crack'
import BenchmarkSubmission from '#models/benchmark_submission'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import Notification from '#models/notification'
import User from '#models/user'
import { AiIntelligenceService } from '#services/ai_intelligence_service'
import { eventLoggerService } from '#services/event_logger_service'
import { queueService } from '#services/queue_service'
import { redisService } from '#services/redis_service'
import { socketService } from '#services/socket_service'
import { aiCronSchedulerService } from '#services/ai_cron_scheduler_service'

export default class AdsAndAiScraperController {
  // =========================================================================
  // 1. PUBLIC ADS ENDPOINTS (`GET /api/v1/ads`, `POST /api/v1/ads/:id/click`)
  // =========================================================================

  /**
   * Public active ad placements by zone (increments impressions count)
   * GET /api/v1/ads?zone=home_mid_banner
   */
  public async publicListAds({ request, response }: HttpContext) {
    const zone = request.input('zone')
    const limit = Math.min(12, Math.max(1, Number(request.input('limit', 6))))

    const query = AdPlacement.query()
      .where('is_active', true)
      .orderBy('priority', 'desc')
      .orderBy('id', 'desc')

    if (zone && zone !== 'all') {
      query.where('placement_zone', zone)
    }

    const ads = await query.limit(limit)

    // Increment impressions asynchronously
    if (ads.length > 0) {
      const ids = ads.map((a) => a.id)
      AdPlacement.query()
        .whereIn('id', ids)
        .increment('impressions_count', 1)
        .catch(() => {})
    }

    return response.ok({
      data: ads.map((a) => a.serialize()),
    })
  }

  /**
   * Track ad click
   * POST /api/v1/ads/:id/click
   */
  public async trackAdClick({ params, response }: HttpContext) {
    const ad = await AdPlacement.find(params.id)
    if (!ad) {
      return response.notFound({ error: 'Ad placement not found' })
    }

    ad.clicksCount = (ad.clicksCount || 0) + 1
    await ad.save()

    return response.ok({
      success: true,
      id: ad.id,
      clicksCount: ad.clicksCount,
      targetUrl: ad.targetUrl,
    })
  }

  // =========================================================================
  // 2. ADMIN ADS & SPONSORSHIPS CRUD (`/api/v1/admin/ads`)
  // =========================================================================

  /**
   * List all ad placements with CTR analytics & filtering
   * GET /api/v1/admin/ads
   */
  public async adminListAds({ request, response }: HttpContext) {
    const page = Number(request.input('page', 1))
    const limit = Math.min(100, Math.max(1, Number(request.input('limit', 25))))
    const search = String(request.input('search', '') || request.input('q', '')).trim()
    const zone = request.input('zone', 'all')
    const status = request.input('status', 'all')

    const query = AdPlacement.query().orderBy('priority', 'desc').orderBy('id', 'desc')

    if (search) {
      query.where((q) => {
        q.whereILike('title', `%${search}%`)
          .orWhereILike('sponsor_name', `%${search}%`)
          .orWhereILike('headline', `%${search}%`)
          .orWhereILike('placement_zone', `%${search}%`)
      })
    }

    if (zone && zone !== 'all') {
      query.where('placement_zone', zone)
    }

    if (status === 'active') {
      query.where('is_active', true)
    } else if (status === 'paused') {
      query.where('is_active', false)
    }

    const paginated = await query.paginate(page, limit)
    const { meta } = paginated.toJSON()

    const data = paginated.all().map((ad) => {
      const impressions = Number(ad.impressionsCount || 0)
      const clicks = Number(ad.clicksCount || 0)
      const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0
      return {
        ...ad.serialize(),
        ctr,
      }
    })

    // Compute aggregate metrics across all ads
    const allAds = await AdPlacement.all()
    const totalImpressions = allAds.reduce((acc, a) => acc + Number(a.impressionsCount || 0), 0)
    const totalClicks = allAds.reduce((acc, a) => acc + Number(a.clicksCount || 0), 0)
    const activeCount = allAds.filter((a) => a.isActive).length
    const avgCtr =
      totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0

    return response.ok({
      meta,
      data,
      summary: {
        totalAds: allAds.length,
        activeCount,
        pausedCount: allAds.length - activeCount,
        totalImpressions,
        totalClicks,
        avgCtr,
      },
    })
  }

  /**
   * Create a new Ad Placement
   * POST /api/v1/admin/ads
   */
  public async createAd({ auth, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()

    const title = String(request.input('title', '')).trim()
    const sponsorName = String(request.input('sponsorName', '')).trim()
    const targetUrl = String(request.input('targetUrl', '')).trim()

    if (!title || !sponsorName || !targetUrl) {
      return response.badRequest({
        error: 'Title, Sponsor Name, and Target URL are required.',
      })
    }

    const ad = await AdPlacement.create({
      title,
      sponsorName,
      placementZone: String(request.input('placementZone', 'home_mid_banner')).trim(),
      adFormat: String(request.input('adFormat', 'banner')).trim(),
      headline: request.input('headline') ? String(request.input('headline')).trim() : title,
      description: request.input('description')
        ? String(request.input('description')).trim()
        : null,
      imageUrl: request.input('imageUrl') ? String(request.input('imageUrl')).trim() : null,
      targetUrl,
      ctaText: String(request.input('ctaText', 'Learn More')).trim(),
      badgeText: String(request.input('badgeText', 'SPONSORED')).trim(),
      accentColor: String(request.input('accentColor', '#FFAB00')).trim(),
      priority: Number(request.input('priority', 10)),
      isActive: request.input('isActive') !== false,
      impressionsCount: Number(request.input('impressionsCount', 0)),
      clicksCount: Number(request.input('clicksCount', 0)),
    })

    await eventLoggerService.log({
      event: 'AD_PLACEMENT_CREATED',
      category: 'ads',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ad_placement',
      targetId: ad.id,
      ip: request.ip(),
      details: `Created ad placement "${ad.title}" for sponsor "${ad.sponsorName}" in zone [${ad.placementZone}]`,
    })

    return response.status(201).json({
      message: `Ad placement "${ad.title}" created successfully!`,
      ad: ad.serialize(),
    })
  }

  /**
   * Update an existing Ad Placement
   * PUT /api/v1/admin/ads/:id
   */
  public async updateAd({ auth, params, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const ad = await AdPlacement.findOrFail(params.id)

    if (request.input('title') !== undefined) ad.title = String(request.input('title')).trim()
    if (request.input('sponsorName') !== undefined)
      ad.sponsorName = String(request.input('sponsorName')).trim()
    if (request.input('placementZone') !== undefined)
      ad.placementZone = String(request.input('placementZone')).trim()
    if (request.input('adFormat') !== undefined)
      ad.adFormat = String(request.input('adFormat')).trim()
    if (request.input('headline') !== undefined)
      ad.headline = request.input('headline') ? String(request.input('headline')).trim() : null
    if (request.input('description') !== undefined)
      ad.description = request.input('description')
        ? String(request.input('description')).trim()
        : null
    if (request.input('imageUrl') !== undefined)
      ad.imageUrl = request.input('imageUrl') ? String(request.input('imageUrl')).trim() : null
    if (request.input('targetUrl') !== undefined)
      ad.targetUrl = String(request.input('targetUrl')).trim()
    if (request.input('ctaText') !== undefined)
      ad.ctaText = String(request.input('ctaText')).trim()
    if (request.input('badgeText') !== undefined)
      ad.badgeText = String(request.input('badgeText')).trim()
    if (request.input('accentColor') !== undefined)
      ad.accentColor = String(request.input('accentColor')).trim()
    if (request.input('priority') !== undefined) ad.priority = Number(request.input('priority'))
    if (request.input('isActive') !== undefined) ad.isActive = Boolean(request.input('isActive'))

    await ad.save()

    await eventLoggerService.log({
      event: 'AD_PLACEMENT_UPDATED',
      category: 'ads',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ad_placement',
      targetId: ad.id,
      ip: request.ip(),
      details: `Updated ad placement "${ad.title}" (${ad.sponsorName}) in zone [${ad.placementZone}]`,
    })

    return response.ok({
      message: `Ad placement "${ad.title}" updated!`,
      ad: ad.serialize(),
    })
  }

  /**
   * Toggle Ad Active / Paused state
   * PATCH /api/v1/admin/ads/:id/toggle
   */
  public async toggleAd({ auth, params, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const ad = await AdPlacement.findOrFail(params.id)

    ad.isActive = request.input('isActive') !== undefined ? Boolean(request.input('isActive')) : !ad.isActive
    await ad.save()

    await eventLoggerService.log({
      event: ad.isActive ? 'AD_PLACEMENT_ACTIVATED' : 'AD_PLACEMENT_PAUSED',
      category: 'ads',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ad_placement',
      targetId: ad.id,
      ip: request.ip(),
      details: `${ad.isActive ? 'Activated' : 'Paused'} ad placement "${ad.title}" (${ad.sponsorName})`,
    })

    return response.ok({
      message: `Ad placement "${ad.title}" is now ${ad.isActive ? 'ACTIVE' : 'PAUSED'}`,
      ad: ad.serialize(),
    })
  }

  /**
   * Delete Ad Placement
   * DELETE /api/v1/admin/ads/:id
   */
  public async deleteAd({ auth, params, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const ad = await AdPlacement.findOrFail(params.id)
    const title = ad.title
    await ad.delete()

    await eventLoggerService.log({
      event: 'AD_PLACEMENT_DELETED',
      category: 'ads',
      severity: 'warning',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ad_placement',
      targetId: params.id,
      ip: request.ip(),
      details: `Deleted ad placement "${title}" (#${params.id})`,
    })

    return response.ok({
      message: `Ad placement "${title}" deleted`,
      id: Number(params.id),
    })
  }

  // =========================================================================
  // 3. SMTP DIAGNOSTICS, CONFIG & WELCOME EMAIL RESEND
  // =========================================================================

  /**
   * Inspect current SMTP settings and Brevo login status
   * GET /api/v1/admin/communications/smtp-config
   */
  public async getSmtpConfig({ response }: HttpContext) {
    const smtpHost = process.env.SMTP_HOST || 'smtp-relay.brevo.com'
    const smtpPort = Number(process.env.SMTP_PORT || 587)
    const smtpUsername = process.env.SMTP_USERNAME || ''
    const mailFromAddress = process.env.MAIL_FROM_ADDRESS || 'notifications@gamerbase.co'
    const mailFromName = process.env.MAIL_FROM_NAME || 'GamerBase Notifications'
    const hasPassword = Boolean(process.env.SMTP_PASSWORD && process.env.SMTP_PASSWORD.length > 4)

    const isBrevoSenderUsernameWarning =
      smtpHost.includes('brevo') && smtpUsername === mailFromAddress

    return response.ok({
      smtpHost,
      smtpPort,
      smtpUsername,
      mailFromAddress,
      mailFromName,
      hasPassword,
      isBrevoSenderUsernameWarning,
      diagnosticHint: isBrevoSenderUsernameWarning
        ? `Notice: SMTP_USERNAME is currently set to "${smtpUsername}". On Brevo (smtp-relay.brevo.com), SMTP_USERNAME must be your Brevo SMTP Login (e.g. xxxx@smtp-brevo.com or your Brevo account email found in Brevo -> SMTP & API), while MAIL_FROM_ADDRESS remains "${mailFromAddress}". Update your Brevo Login Username below to enable live Brevo relay.`
        : 'SMTP configuration ready.',
    })
  }

  /**
   * Update SMTP credentials at runtime + persist to backend/.env
   * POST /api/v1/admin/communications/smtp-config
   */
  public async updateSmtpConfig({ auth, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()

    const smtpHost = String(request.input('smtpHost', process.env.SMTP_HOST || 'smtp-relay.brevo.com')).trim()
    const smtpPort = String(request.input('smtpPort', process.env.SMTP_PORT || '587')).trim()
    const smtpUsername = String(request.input('smtpUsername', process.env.SMTP_USERNAME || '')).trim()
    const smtpPassword = request.input('smtpPassword')
      ? String(request.input('smtpPassword')).trim()
      : process.env.SMTP_PASSWORD || ''
    const mailFromAddress = String(
      request.input('mailFromAddress', process.env.MAIL_FROM_ADDRESS || 'notifications@gamerbase.co')
    ).trim()
    const mailFromName = String(
      request.input('mailFromName', process.env.MAIL_FROM_NAME || 'GamerBase Notifications')
    ).trim()

    // Update live process.env immediately
    process.env.SMTP_HOST = smtpHost
    process.env.SMTP_PORT = smtpPort
    process.env.SMTP_USERNAME = smtpUsername
    if (smtpPassword) process.env.SMTP_PASSWORD = smtpPassword
    process.env.MAIL_FROM_ADDRESS = mailFromAddress
    process.env.MAIL_FROM_NAME = mailFromName

    // Also persist to backend/.env if writable
    try {
      const envPath = path.join(process.cwd(), '.env')
      if (fs.existsSync(envPath)) {
        let envContent = fs.readFileSync(envPath, 'utf8')
        const upsertEnvKey = (key: string, val: string) => {
          const formatted = val.includes(' ') ? `"${val}"` : val
          const rx = new RegExp(`^${key}=.*$`, 'm')
          if (rx.test(envContent)) {
            envContent = envContent.replace(rx, `${key}=${formatted}`)
          } else {
            envContent += `\n${key}=${formatted}`
          }
        }
        upsertEnvKey('SMTP_HOST', smtpHost)
        upsertEnvKey('SMTP_PORT', smtpPort)
        upsertEnvKey('SMTP_USERNAME', smtpUsername)
        if (smtpPassword) upsertEnvKey('SMTP_PASSWORD', smtpPassword)
        upsertEnvKey('MAIL_FROM_ADDRESS', mailFromAddress)
        upsertEnvKey('MAIL_FROM_NAME', mailFromName)
        fs.writeFileSync(envPath, envContent, 'utf8')
      }
    } catch {}

    await eventLoggerService.log({
      event: 'SMTP_CONFIG_UPDATED',
      category: 'communications',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      ip: request.ip(),
      details: `Updated SMTP relay settings (${smtpHost}:${smtpPort}, user: ${smtpUsername}, from: ${mailFromAddress})`,
    })

    return response.ok({
      message: 'SMTP configuration updated and applied immediately!',
      smtpHost,
      smtpPort: Number(smtpPort),
      smtpUsername,
      mailFromAddress,
      mailFromName,
    })
  }

  /**
   * Resend Welcome Email & In-App Notification to any user or email address
   * POST /api/v1/admin/communications/resend-welcome
   */
  public async resendWelcomeEmail({ auth, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const targetEmail = String(request.input('email', '')).trim()
    const userId = request.input('userId') ? Number(request.input('userId')) : null

    let targetUser: User | null = null
    if (userId) {
      targetUser = await User.find(userId)
    } else if (targetEmail) {
      targetUser = await User.findBy('email', targetEmail)
    }

    const emailToUse = targetUser?.email || targetEmail || admin.email
    const nameToUse = targetUser?.fullName || emailToUse.split('@')[0] || 'Gamer'

    if (targetUser) {
      try {
        await Notification.create({
          userId: targetUser.id,
          type: 'system',
          title: `Welcome to GamerBase, ${nameToUse}!`,
          message:
            'Your Rig Intelligence profile is active. Configure your GPU/CPU specs in the dashboard to unlock personalized FPS benchmarks and DRM alerts.',
          link: '/dashboard',
          isRead: false,
        })
      } catch {}
    }

    const result = await queueService.processWelcomeMail({
      userId: targetUser?.id || admin.id,
      email: emailToUse,
      fullName: nameToUse,
    })

    return response.ok({
      message: result.delivered
        ? `Welcome email delivered to ${emailToUse} via ${result.transport}!`
        : `Welcome email queued in outbox & in-app notification sent to ${emailToUse}. (${result.diagnostic || 'Check SMTP Login Username'})`,
      delivered: result.delivered,
      transport: result.transport,
      diagnostic: result.diagnostic,
    })
  }

  // =========================================================================
  // 4. ADMIN AI WEB SCRAPER & FRIENDLY UGC REWRITER STUDIO
  // =========================================================================

  /**
   * List AI Scrape & Rewrite jobs history
   * GET /api/v1/admin/ai-scraper/jobs
   */
  public async listScrapeJobs({ request, response }: HttpContext) {
    const page = Number(request.input('page', 1))
    const limit = Math.min(50, Math.max(1, Number(request.input('limit', 15))))
    const targetType = request.input('targetType', 'all')

    const query = AiScrapeJob.query().orderBy('id', 'desc')
    if (targetType && targetType !== 'all') {
      query.where('target_type', targetType)
    }

    const paginated = await query.paginate(page, limit)
    const { meta } = paginated.toJSON()
    const data = paginated.all().map((j) => j.serialize())

    const boards = await CommunityBoard.query().orderBy('subscriber_count', 'desc')

    return response.ok({
      meta,
      data,
      boards: boards.map((b) => ({ id: b.id, name: b.name, slug: b.slug })),
    })
  }

  /**
   * Scrape an external URL (or raw pasted text/HTML) and use AI to alter & rewrite
   * it into friendly, authentic, user-generated content.
   * POST /api/v1/admin/ai-scraper/preview
   */
  public async previewScrapeUrl({ auth, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()

    const sourceUrl = String(request.input('sourceUrl', '')).trim()
    const rawInputText = String(request.input('rawInputText', '')).trim()
    const targetType = (request.input('targetType') || 'community_post') as
      | 'community_post'
      | 'game'
      | 'crack_status'
      | 'benchmark'
      | 'voice_cast_and_trailers'
      | 'voice_cast_and_trailers'
    const aiPersona = (request.input('aiPersona') || 'friendly_gamer') as
      | 'friendly_gamer'
      | 'rig_benchmarker'
      | 'stutter_fixer'
      | 'drm_watcher'
    const customInstructions = String(request.input('customInstructions', '')).trim()
    const boardSlug = String(request.input('boardSlug', 'general')).trim()
    const gameTitleHint = String(request.input('gameTitleHint', '')).trim()
    const includeSimulatedReplies = request.input('includeSimulatedReplies') !== false
    const autoPublish = Boolean(request.input('autoPublish', false))

    if (!sourceUrl && !rawInputText) {
      return response.badRequest({
        error: 'Please provide a Target URL to scrape or paste raw article/notes text.',
      })
    }

    const result = await AiIntelligenceService.scrapeAndRewriteUrl({
      sourceUrl: sourceUrl || 'https://gamerbase.co/ai-curated-import',
      rawInputText,
      targetType,
      aiPersona,
      customInstructions,
      boardSlug,
      gameTitleHint,
      includeSimulatedReplies,
    })

    const job = await AiScrapeJob.create({
      sourceUrl: result.sourceUrl,
      targetType: result.targetType,
      aiPersona: result.aiPersona,
      status: 'preview_ready',
      rawExtracted: result.rawExtracted,
      aiRewritten: result.aiRewritten,
      initiatedByUserId: admin.id,
    })

    await eventLoggerService.log({
      event: 'AI_SCRAPER_PREVIEW_GENERATED',
      category: 'ai_scraper',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ai_scrape_job',
      targetId: job.id,
      ip: request.ip(),
      details: `AI scraped & rewrote "${result.rawExtracted.pageTitle}" from ${result.sourceUrl} into [${targetType}] using persona [${aiPersona}]`,
    })

    if (autoPublish) {
      const published = await this.executePublishScrapedEntity(admin, job, result.aiRewritten)
      return response.status(201).json({
        message: `Scraped, rewritten with AI, and published to ${published.entityType}!`,
        job: job.serialize(),
        preview: result,
        published,
      })
    }

    return response.ok({
      message: 'Scraped content altered and rewritten into friendly user-generated content!',
      job: job.serialize(),
      preview: result,
    })
  }

  /**
   * Publish AI-rewritten content (with any admin edits) into the live GamerBase database
   * POST /api/v1/admin/ai-scraper/publish
   */
  public async publishScrapedContent({ auth, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const jobId = request.input('jobId') ? Number(request.input('jobId')) : null
    const targetType = (request.input('targetType') || 'community_post') as
      | 'community_post'
      | 'game'
      | 'crack_status'
      | 'benchmark'
    const aiRewrittenPayload = request.input('aiRewritten') || {}

    let job: AiScrapeJob | null = null
    if (jobId) {
      job = await AiScrapeJob.find(jobId)
    }
    if (!job) {
      job = await AiScrapeJob.create({
        sourceUrl: String(request.input('sourceUrl', 'https://gamerbase.co/ai-import')),
        targetType,
        aiPersona: String(request.input('aiPersona', 'friendly_gamer')),
        status: 'preview_ready',
        rawExtracted: request.input('rawExtracted') || {},
        aiRewritten: aiRewrittenPayload,
        initiatedByUserId: admin.id,
      })
    } else {
      job.targetType = targetType
      job.aiRewritten = {
        ...(job.aiRewritten || {}),
        ...aiRewrittenPayload,
      }
      await job.save()
    }

    const published = await this.executePublishScrapedEntity(admin, job, job.aiRewritten)

    await eventLoggerService.log({
      event: 'AI_SCRAPER_CONTENT_PUBLISHED',
      category: 'ai_scraper',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: published.entityType,
      targetId: published.entityId,
      ip: request.ip(),
      details: `Published AI-rewritten [${published.entityType}] "${published.title}" from ${job.sourceUrl}`,
    })

    return response.status(201).json({
      message: `Successfully published AI-rewritten ${published.entityType}: "${published.title}"!`,
      job: job.serialize(),
      published,
    })
  }

  /**
   * Delete AI Scrape Job history record
   * DELETE /api/v1/admin/ai-scraper/jobs/:id
   */
    public async deleteScrapeJob({ params, response }: HttpContext) {
    const job = await AiScrapeJob.findOrFail(params.id)
    await job.delete()
    return response.ok({ message: 'Scrape job deleted', id: Number(params.id) })
  }

  /**
   * Get single AI Scrape Job details
   * GET /api/v1/admin/ai-scraper/jobs/:id
   */
  public async getScrapeJob({ params, response }: HttpContext) {
    const job = await AiScrapeJob.findOrFail(params.id)
    return response.ok({ job: job.serialize() })
  }

  /**
   * Update AI Scrape Job record
   * PUT /api/v1/admin/ai-scraper/jobs/:id
   */
  public async updateScrapeJob({ auth, params, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const job = await AiScrapeJob.findOrFail(params.id)

    if (request.input('targetType')) {
      job.targetType = request.input('targetType')
    }
    if (request.input('aiPersona')) {
      job.aiPersona = request.input('aiPersona')
    }
    if (request.input('status')) {
      job.status = request.input('status')
    }
    if (request.input('rawExtracted')) {
      job.rawExtracted = {
        ...(job.rawExtracted || {}),
        ...request.input('rawExtracted'),
      }
    }
    if (request.input('aiRewritten')) {
      job.aiRewritten = {
        ...(job.aiRewritten || {}),
        ...request.input('aiRewritten'),
      }
    }

    await job.save()

    let published = null
    if (request.input('publishImmediately') === true) {
      published = await this.executePublishScrapedEntity(admin, job, job.aiRewritten)
    }

    await eventLoggerService.log({
      event: 'AI_SCRAPE_JOB_UPDATED',
      category: 'ai_scraper',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ai_scrape_job',
      targetId: job.id,
      ip: request.ip(),
      details: `Updated AI scrape job #${job.id} (target: ${job.targetType}${published ? ', published immediately' : ''})`,
    })

    return response.ok({
      message: published ? `Job updated and published to ${published.entityType}!` : 'Scrape job updated successfully!',
      job: job.serialize(),
      published,
    })
  }

  /**
   * Bulk Actions on Ad Placements (Activate, Pause, Delete)
   * POST /api/v1/admin/ads/bulk-action
   */
  public async bulkAdAction({ auth, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const { adIds, action } = request.only(['adIds', 'action'])

    if (!Array.isArray(adIds) || adIds.length === 0) {
      return response.badRequest({ error: 'Please select at least one campaign' })
    }

    if (!['activate', 'pause', 'delete'].includes(action)) {
      return response.badRequest({ error: 'Invalid bulk action for ad campaigns' })
    }

    let affected = 0
    if (action === 'activate') {
      const ads = await AdPlacement.query().whereIn('id', adIds)
      for (const a of ads) {
        a.isActive = true
        await a.save()
        affected++
      }
    } else if (action === 'pause') {
      const ads = await AdPlacement.query().whereIn('id', adIds)
      for (const a of ads) {
        a.isActive = false
        await a.save()
        affected++
      }
    } else if (action === 'delete') {
      const ads = await AdPlacement.query().whereIn('id', adIds)
      for (const a of ads) {
        await a.delete()
        affected++
      }
    }

    await eventLoggerService.log({
      event: `ADS_BULK_${action.toUpperCase()}`,
      category: 'ads',
      severity: action === 'delete' ? 'warning' : 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ad',
      targetId: 'multiple',
      ip: request.ip(),
      details: `Performed bulk ${action} on ${affected} ad campaigns.`,
    })

    return response.ok({
      message: `Successfully performed ${action} on ${affected} ad campaigns.`,
      affected,
    })
  }

  /**
   * Bulk Delete AI Scraper Jobs
   * POST /api/v1/admin/ai-scraper/jobs/bulk-delete
   */
  public async bulkDeleteScrapeJobs({ auth, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const { jobIds } = request.only(['jobIds'])

    if (!Array.isArray(jobIds) || jobIds.length === 0) {
      return response.badRequest({ error: 'Please select at least one scraping job' })
    }

    const jobs = await AiScrapeJob.query().whereIn('id', jobIds)
    for (const j of jobs) {
      await j.delete()
    }

    await eventLoggerService.log({
      event: 'AI_SCRAPER_BULK_DELETE',
      category: 'ai_scraper',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ai_scrape_job',
      targetId: 'multiple',
      ip: request.ip(),
      details: `Bulk deleted ${jobs.length} AI scrape jobs from history.`,
    })

    return response.ok({
      message: `Deleted ${jobs.length} scraping jobs successfully.`,
      deletedCount: jobs.length,
    })
  }

  /**
   * Helper: Creates the target database record (`CommunityPost` + replies, `Game`, `GameCrack`, or `BenchmarkSubmission`)
   */
  private async executePublishScrapedEntity(
    admin: User,
    job: AiScrapeJob,
    rewritten: any
  ): Promise<{ entityType: string; entityId: number; title: string; slug?: string }> {
    const targetType = job.targetType

    if (targetType === 'game') {
      const gData = rewritten?.gameData || {}
      const title = String(gData.title || rewritten?.title || 'Featured PC Game').trim()
      const baseSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')

      let game = await igdbService.findExistingGameMatch({ slug: baseSlug, title })
      const isNewGame = !game
      if (!game) {
        const genresList = Array.isArray(gData.genres) ? gData.genres.join(', ') : null

        game = await igdbService.createScrapedGameWithArtwork({
          title,
          slug: baseSlug,
          lookupSlug: baseSlug,
          description: gData.description || rewritten?.postContent,
          fallbackDescription: 'AI-curated PC gaming release and performance telemetry profile.',
          developer: gData.developer,
          fallbackDeveloper: 'Studio Team',
          publisher: gData.publisher,
          fallbackPublisher: 'PC Publishing',
          releaseDateIso: gData.releaseDate,
          genre: genresList || 'Action, RPG',
          externalCoverUrl: gData.coverImageUrl,
          externalBannerUrl: gData.coverImageUrl,
        })
      }

      if (isNewGame && gData.minimumRequirements) {
        await GameRequirement.updateOrCreate(
          { gameId: game.id, tier: 'minimum' },
          {
            gameId: game.id,
            tier: 'minimum',
            os: gData.minimumRequirements.os || 'Windows 10/11 64-bit',
            cpuLabel: gData.minimumRequirements.cpu || 'AMD Ryzen 5 5600X / Intel Core i5-12400F',
            gpuLabel: gData.minimumRequirements.gpu || 'NVIDIA GeForce RTX 3060 12GB',
            cpuTier: 50,
            gpuTier: 50,
            minRamGb: Number(gData.minimumRequirements.ramGb || 16),
            minVramGb: 8,
            storageGb: Number(gData.minimumRequirements.storageGb || 70),
            directX: 'DirectX 12',
            targetResolution: '1080p',
            targetFps: 60,
          }
        )
      }

      if (isNewGame && gData.recommendedRequirements) {
        await GameRequirement.updateOrCreate(
          { gameId: game.id, tier: 'recommended' },
          {
            gameId: game.id,
            tier: 'recommended',
            os: gData.recommendedRequirements.os || 'Windows 11 64-bit',
            cpuLabel: gData.recommendedRequirements.cpu || 'AMD Ryzen 7 7800X3D',
            gpuLabel: gData.recommendedRequirements.gpu || 'NVIDIA GeForce RTX 4070 Super',
            cpuTier: 75,
            gpuTier: 75,
            minRamGb: Number(gData.recommendedRequirements.ramGb || 32),
            minVramGb: 12,
            storageGb: Number(gData.recommendedRequirements.storageGb || 70),
            directX: 'DirectX 12',
            targetResolution: '1440p',
            targetFps: 90,
          }
        )
      }

      job.status = 'published'
      job.createdEntityType = 'game'
      job.createdEntityId = game.id
      await job.save()

      await redisService.delPattern('games:*')
      return { entityType: 'game', entityId: game.id, title: game.title, slug: game.slug }
    }

        if (targetType === 'crack_status') {
      const cData = rewritten?.crackData || {}
      const rawList: any[] =
        Array.isArray(cData.cracksList) && cData.cracksList.length > 0
          ? cData.cracksList
          : cData.gameTitle
            ? [cData]
            : []

      if (rawList.length === 0) {
        rawList.push({
          gameTitle: String(rewritten?.title || 'Featured PC Title').trim(),
          status: 'uncracked',
          drmProtection: 'Steam DRM',
        })
      }

      let count = 0
      let lastCrack: GameCrack | null = null
      const processedTitles: string[] = []

      for (const item of rawList) {
        const gameTitle = String(item.gameTitle || '').trim()
        if (!gameTitle || gameTitle.length < 2) continue

        const slug = gameTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '')

        if (!slug) continue

        let matchingGame = await igdbService.findExistingGameMatch({ slug, title: gameTitle })

        if (!matchingGame) {
          matchingGame = await igdbService.createScrapedGameWithArtwork({
            title: gameTitle,
            slug,
            description: item.notes,
            fallbackDescription: 'PC video game release tracked for DRM anti-tamper and scene updates.',
            releaseDateIso: item.releaseDate || item.crackDate,
            externalCoverUrl: item.coverUrl,
            externalBannerUrl: item.headerUrl,
          })
        }

        const drmProtection = String(item.drmProtection || 'Steam DRM').trim() || 'Steam DRM'
        const cleanStatus = igdbService.normalizeCrackStatus(item.status, drmProtection, item.sceneGroup)
        const parsedCrackDate = item.crackDate ? DateTime.fromISO(item.crackDate) : null
        const validCrackDate =
          cleanStatus === 'uncracked'
            ? null
            : parsedCrackDate && parsedCrackDate.isValid
              ? parsedCrackDate
              : matchingGame?.releaseDate?.isValid
                ? matchingGame.releaseDate
                : DateTime.now()
        const normalizedGroup =
          cleanStatus === 'uncracked'
            ? null
            : item.sceneGroup && !['DENUVOWO', 'ARTIFACT', 'NONE'].includes(String(item.sceneGroup).toUpperCase())
              ? String(item.sceneGroup).trim()
              : cleanStatus === 'drm_free'
                ? 'GOG / Native'
                : 'RUNE'
        const daysLabel = igdbService.formatDaysUntilCrackLabel(
          matchingGame?.releaseDate,
          validCrackDate,
          cleanStatus,
          drmProtection
        )

        let existingCrack = matchingGame?.id
          ? await GameCrack.findBy('gameId', matchingGame.id)
          : null
        if (!existingCrack) {
          existingCrack = await GameCrack.query().whereRaw('lower(trim(slug)) = ?', [slug]).first()
        }

        if (existingCrack) {
          const preserveVerified =
            (existingCrack.status === 'cracked' || existingCrack.status === 'drm_free') &&
            !igdbService.isFakeSceneGroup(existingCrack.sceneGroup) &&
            cleanStatus === 'uncracked'

          if (preserveVerified) {
            if (matchingGame?.id) existingCrack.gameId = matchingGame.id
            existingCrack.checkedAt = DateTime.now()
          } else {
            existingCrack.gameTitle = gameTitle
            if (matchingGame?.id) existingCrack.gameId = matchingGame.id
            existingCrack.drmProtection = drmProtection
            existingCrack.status = cleanStatus
            existingCrack.sceneGroup = normalizedGroup
            existingCrack.crackDate = validCrackDate
            existingCrack.daysUntilCrack = daysLabel
            existingCrack.checkedAt = DateTime.now()
            if (item.notes) existingCrack.notes = item.notes
          }
          await existingCrack.save()
          lastCrack = existingCrack
        } else {
          lastCrack = await GameCrack.create({
            gameId: matchingGame?.id ?? null,
            gameTitle,
            slug: matchingGame?.slug || slug,
            drmProtection,
            status: cleanStatus,
            sceneGroup: normalizedGroup,
            notes: item.notes || rewritten?.summary || null,
            crackDate: validCrackDate,
            daysUntilCrack: daysLabel,
            checkedAt: DateTime.now(),
          })
        }

        count++
        processedTitles.push(gameTitle)
      }

      job.status = 'published'
      job.createdEntityType = 'crack_status'
      job.createdEntityId = lastCrack?.id || 0
      await job.save()

      await redisService.delPattern('cracks:*')
      return {
        entityType: 'crack_status',
        entityId: lastCrack?.id || 0,
        title: count > 1 ? `Batch of ${count} PC Crack Statuses (${processedTitles.slice(0, 3).join(', ')}...)` : (lastCrack?.gameTitle || 'Crack Status'),
        slug: lastCrack?.slug,
      }
    }

    if (targetType === 'benchmark') {
      const bData = rewritten?.benchmarkData || {}
      const gameTitle = String(bData.gameTitle || rewritten?.title || 'Featured Game').trim()
      let game = await Game.query().whereILike('title', `%${gameTitle}%`).first()
      if (!game) {
        game = await Game.query().first()
      }

      const cpuRecord = await HardwareCpu.query().first()
      const gpuRecord = await HardwareGpu.query().first()

      const bench = await BenchmarkSubmission.create({
        userId: admin.id,
        gameId: game ? game.id : 1,
        cpuId: cpuRecord ? cpuRecord.id : 1,
        gpuId: gpuRecord ? gpuRecord.id : 1,
        ramGb: Number(bData.ramGb || 32),
        resolution: '1440p',
        graphicsPreset: 'high',
        avgFps: Number(bData.avgFps || 85),
        minFps1Percent: Number(bData.minFps || 64),
        minFps01Percent: Math.max(20, Number(bData.minFps || 64) - 8),
        os: 'Windows 11 64-bit',
        notes: bData.notes || rewritten?.summary || 'AI-curated community benchmark report.',
        isVerified: true,
        upvotesCount: 1,
      })

      job.status = 'published'
      job.createdEntityType = 'benchmark'
      job.createdEntityId = bench.id
      await job.save()

      return {
        entityType: 'benchmark',
        entityId: bench.id,
        title: `${gameTitle} (${bData.gpuModel || 'RTX 4070 Super'} @ ${bench.resolution} — ${bench.avgFps} FPS)`,
      }
    }

    if (targetType === 'voice_cast_and_trailers') {
      const mediaData = rewritten?.mediaIntelData || rewritten || {}
      const gameTitle = String(mediaData.gameTitle || rewritten?.title || 'Featured PC Game').trim()
      let game = await Game.query().whereILike('title', `%${gameTitle}%`).first()
      const slug = game ? game.slug : gameTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

      const trailersList = Array.isArray(mediaData.trailers) ? mediaData.trailers : []
      const castList = Array.isArray(mediaData.voiceCast) ? mediaData.voiceCast : []

      for (const t of trailersList) {
        if (t.youtubeId) {
          await IntelContribution.create({
            gameSlug: slug,
            contributionType: 'trailer',
            trailerTitle: t.title || `${gameTitle} Official Trailer`,
            youtubeId: t.youtubeId,
            trailerType: t.type || 'Official Gameplay',
            duration: t.duration || '2:30',
            contributorName: 'AI Web Scraper Engine',
            status: 'approved',
          })
        }
      }

      for (const c of castList) {
        if (c.actorName && c.characterName) {
          await IntelContribution.create({
            gameSlug: slug,
            contributionType: 'voice_cast',
            characterName: c.characterName,
            actorName: c.actorName,
            roleType: c.roleType || 'Major Supporting',
            actorAvatarUrl: c.avatarUrl || null,
            notes: c.notableWorks || null,
            contributorName: 'AI Web Scraper Engine',
            status: 'approved',
          })
        }
      }

      await redisService.del(`games:slug:v4:${slug}`)
      if (game) {
        await redisService.del(`games:slug:v4:${game.slug}`)
      }

      job.status = 'published'
      job.createdEntityType = 'voice_cast_and_trailers'
      job.createdEntityId = game ? game.id : 0
      await job.save()

      return {
        entityType: 'voice_cast_and_trailers',
        entityId: game ? game.id : 0,
        title: `${gameTitle} (${trailersList.length} trailers, ${castList.length} voice actors)`,
        slug,
      }
    }

    // Default: 'community_post' (+ optional simulated friendly community replies)
    const boardSlug = String(rewritten?.boardSlug || 'general').trim()
    let board = await CommunityBoard.query().where('slug', boardSlug).first()
    if (!board) {
      board = await CommunityBoard.query().first()
    }
    if (!board) {
      board = await CommunityBoard.create({
        name: 'General Gaming & Hardware',
        slug: 'general',
        description: 'Community gaming discussions, PC setups, and performance threads',
        subscriberCount: 10,
      })
    }

    const postTitle = String(rewritten?.postTitle || rewritten?.title || 'Gaming Community Discussion').trim()
    const postContent = String(
      rewritten?.postContent || rewritten?.summary || 'Sharing PC gaming performance insights with the community!'
    ).trim()

    const baseSlug = postTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
      .slice(0, 70)
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`

    const post = await CommunityPost.create({
      boardId: board.id,
      userId: admin.id,
      title: postTitle,
      slug: uniqueSlug,
      content: postContent,
      category: 'performance',
      type: 'text',
      upvotesCount: 3,
      downvotesCount: 0,
      score: 3,
      helpfulReactionsCount: 2,
      isSolution: false,
      commentsCount: 0,
      hotRank: 2.5,
      isPinned: false,
      isLocked: false,
    })

    await CommunityVote.firstOrCreate(
      { userId: admin.id, voteableType: 'post', voteableId: post.id },
      { userId: admin.id, voteableType: 'post', voteableId: post.id, value: 1 }
    )

    // Create optional AI-rewritten friendly community replies so the thread feels lively & user-generated
    const generatedComments = Array.isArray(rewritten?.generatedComments)
      ? rewritten.generatedComments
      : []

    if (generatedComments.length > 0) {
      const communityUsers = await User.query().where('is_banned', false).limit(5)
      let cCount = 0
      for (let i = 0; i < generatedComments.length; i++) {
        const cItem = generatedComments[i]
        if (!cItem?.content) continue
        const commenter = communityUsers[i % Math.max(1, communityUsers.length)] || admin
        const comment = await CommunityComment.create({
          postId: post.id,
          parentId: null,
          userId: commenter.id,
          content: String(cItem.content).trim(),
          path: '',
          depth: 0,
          upvotesCount: 2,
          downvotesCount: 0,
          score: 2,
          isDeleted: false,
        })
        comment.path = comment.id.toString().padStart(5, '0')
        await comment.save()
        cCount++
      }
      post.commentsCount = cCount
      await post.save()
    }

    job.status = 'published'
    job.createdEntityType = 'community_post'
    job.createdEntityId = post.id
    await job.save()

    await post.load('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
    await post.load('board')
    socketService.broadcastNewPost({ ...post.serialize(), userVote: 1 })

    return {
      entityType: 'community_post',
      entityId: post.id,
      title: post.title,
      slug: post.slug,
    }
  }

  // =========================================================================
  // 5. AUTOMATED AI SCRAPER CRON FEEDS & SCHEDULED PIPELINE
  // =========================================================================

  /**
   * List all configured AI Scraper Cron Feeds (seeds defaults if empty)
   * GET /api/v1/admin/ai-scraper/cron-feeds
   */
  public async listCronFeeds({ response }: HttpContext) {
    let feeds = await AiScrapeCronFeed.query().orderBy('id', 'asc')

    // Ensure isitcracked.com watcher is seeded
    const hasIsItCracked = feeds.some((f) => (f.sourceUrl || '').toLowerCase().includes('isitcracked.com'))
    if (!hasIsItCracked) {
      await AiScrapeCronFeed.create({
        name: 'IsItCracked.com Live Crack Status & DRM Tracker',
        feedType: 'crack_status' as const,
        cronExpression: '30 * * * *',
        sourceUrl: 'https://isitcracked.com/',
        targetType: 'crack_status',
        aiPersona: 'drm_watcher',
        customInstructions: 'Extract latest releases, crack status (cracked, uncracked, drm_free), scene release groups (FLT, RUNE, EMPRESS), DRM protection type, and crack dates. Match and persist with games catalog.',
        isActive: true,
        autoPublish: true,
        totalRunsCount: 0,
      })
      feeds = await AiScrapeCronFeed.query().orderBy('id', 'asc')
    }

    // Ensure IGDB Catalog Sync watcher is seeded
    const hasIgdb = feeds.some((f) => (f.sourceUrl || '').toLowerCase().includes('igdb'))
    if (!hasIgdb) {
      await AiScrapeCronFeed.create({
        name: 'IGDB PC Games Catalog Ingestion & Specs Sync',
        feedType: 'game' as const,
        cronExpression: '0 * * * *',
        sourceUrl: 'https://api.igdb.com/v4/games',
        targetType: 'game',
        aiPersona: 'friendly_gamer',
        customInstructions: 'Fetch popular, upcoming, and top-rated PC releases from official IGDB API, download artwork/covers, extract developer/publisher, calculate hardware tiers, and persist to GamerBase database.',
        isActive: true,
        autoPublish: true,
        totalRunsCount: 0,
      })
      feeds = await AiScrapeCronFeed.query().orderBy('id', 'asc')
    }

    if (feeds.length === 0) {
      // Seed default production feeds
      const defaultFeeds = [
        {
          name: 'Scene DRM & Crack Status Watcher',
          feedType: 'crack_status' as const,
          cronExpression: '0 */6 * * *',
          sourceUrl: 'https://gamerbase.co/scene-releases-feed',
          targetType: 'crack_status',
          aiPersona: 'drm_watcher',
          customInstructions: 'Extract latest scene release groups (FLT, RUNE, EMPRESS), bypass methods, and Denuvo status updates. Format cleanly.',
          isActive: true,
          autoPublish: true,
          totalRunsCount: 14,
        },
        {
          name: 'PC Catalog 4K Trailers & Voice Credits Scraper',
          feedType: 'voice_cast_and_trailers' as const,
          cronExpression: '0 0 * * *',
          sourceUrl: 'https://en.wikipedia.org/wiki/List_of_video_game_voice_actors',
          targetType: 'voice_cast_and_trailers',
          aiPersona: 'friendly_gamer',
          customInstructions: 'Extract authentic voice cast character credits and 4K launch trailer IDs for newly released PC games.',
          isActive: true,
          autoPublish: true,
          totalRunsCount: 8,
        },
        {
          name: 'GPU Telemetry & 1% Low Frametime Benchmark Aggregator',
          feedType: 'benchmark' as const,
          cronExpression: '15 * * * *',
          sourceUrl: 'https://gamerbase.co/community/benchmarks/rtx-40-series-frametimes',
          targetType: 'benchmark',
          aiPersona: 'rig_benchmarker',
          customInstructions: 'Extract 1440p and 4K average and 1% low FPS telemetry for RTX 4070/4080/4090 and RX 7800 XT.',
          isActive: true,
          autoPublish: true,
          totalRunsCount: 19,
        },
      ]

      for (const df of defaultFeeds) {
        await AiScrapeCronFeed.create(df)
      }

      feeds = await AiScrapeCronFeed.query().orderBy('id', 'asc')
    }

    return response.ok({
      feeds: feeds.map((f) => f.serialize()),
      data: feeds.map((f) => f.serialize()),
    })
  }

  /**
   * Create or update an AI Scraper Cron Feed
   * POST /api/v1/admin/ai-scraper/cron-feeds
   */
  public async createOrUpdateCronFeed({ auth, params, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const id = params?.id ? Number(params.id) : (request.input('id') ? Number(request.input('id')) : null)

    let feed: AiScrapeCronFeed | null = null
    if (id) {
      feed = await AiScrapeCronFeed.find(id)
    }

    const payload = {
      name: String(request.input('name', 'Custom AI Scraper Feed')).trim(),
      feedType: (request.input('feedType') || 'crack_status') as any,
      cronExpression: String(request.input('cronExpression', '0 */6 * * *')).trim(),
      sourceUrl: String(request.input('sourceUrl', 'https://gamerbase.co/custom-feed')).trim(),
      targetType: String(request.input('targetType', 'crack_status')).trim(),
      aiPersona: String(request.input('aiPersona', 'drm_watcher')).trim(),
      customInstructions: request.input('customInstructions') ? String(request.input('customInstructions')).trim() : null,
      isActive: request.input('isActive') !== undefined ? Boolean(request.input('isActive')) : true,
      autoPublish: request.input('autoPublish') !== undefined ? Boolean(request.input('autoPublish')) : true,
    }

    if (feed) {
      feed.merge(payload)
      await feed.save()
    } else {
      feed = await AiScrapeCronFeed.create(payload)
    }

    await eventLoggerService.log({
      event: id ? 'AI_CRON_FEED_UPDATED' : 'AI_CRON_FEED_CREATED',
      category: 'ai_scraper',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ai_scrape_cron_feed',
      targetId: feed.id,
      ip: request.ip(),
      details: `Configured automated AI scraper cron feed "${feed.name}" [${feed.cronExpression}] for target [${feed.targetType}]`,
    })

    return response.status(id ? 200 : 201).json({
      message: `AI Scraper Cron Feed "${feed.name}" saved successfully!`,
      feed: feed.serialize(),
    })
  }

  /**
   * Update an existing AI Scraper Cron Feed
   * PUT /api/v1/admin/ai-scraper/cron-feeds/:id
   */
  public async updateCronFeed(ctx: HttpContext) {
    return this.createOrUpdateCronFeed(ctx)
  }

  /**
   * Run an AI Scraper Cron Feed immediately on-demand
   * POST /api/v1/admin/ai-scraper/cron-feeds/:id/run
   */
  public async runCronFeedNow({ auth, params, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const feed = await AiScrapeCronFeed.findOrFail(params.id)

    try {
      if (feed.sourceUrl.toLowerCase().includes('igdb') || (feed.targetType === 'game' && feed.name.toLowerCase().includes('igdb'))) {
        const syncResult = await igdbService.syncBatchGamesFromIgdb(40)
        const trailerResult = await igdbService.syncMissingTrailersForGames(25)
        feed.lastRunAt = DateTime.now()
        feed.lastRunStatus = 'success'
        feed.lastRunMessage = `IGDB Sync: Discovered and persisted ${syncResult.newlyPersistedCount} unpersisted games (${syncResult.cracksSyncedCount} crack statuses synced) and added ${trailerResult.trailersAdded} YouTube trailers.`
        feed.totalRunsCount = (feed.totalRunsCount || 0) + 1
        await feed.save()

        const job = await AiScrapeJob.create({
          sourceUrl: feed.sourceUrl,
          targetType: 'game',
          aiPersona: feed.aiPersona,
          status: 'published',
          rawExtracted: {
            pageTitle: `IGDB API Catalog Sync (${syncResult.count} games)`,
            wordCount: syncResult.count * 30,
            syncedGames: syncResult.games,
          },
          aiRewritten: {
            title: `IGDB Catalog Sync: ${syncResult.count} Games Persisted`,
            summary: `Synchronized ${syncResult.count} verified PC titles and hardware specs from official IGDB API.`,
          },
          createdEntityType: 'game',
          createdEntityId: syncResult.games[0]?.id || 0,
          initiatedByUserId: admin.id,
        })

        return response.ok({
          message: feed.lastRunMessage,
          feed: feed.serialize(),
          job: job.serialize(),
          published: { entityType: 'game', count: syncResult.count, games: syncResult.games },
        })
      }
      const result = await AiIntelligenceService.scrapeAndRewriteUrl({
        sourceUrl: feed.sourceUrl,
        targetType: feed.targetType as any,
        aiPersona: feed.aiPersona as any,
        customInstructions: feed.customInstructions || undefined,
        includeSimulatedReplies: true,
      })

      const job = await AiScrapeJob.create({
        sourceUrl: result.sourceUrl,
        targetType: result.targetType,
        aiPersona: result.aiPersona,
        status: 'preview_ready',
        rawExtracted: result.rawExtracted,
        aiRewritten: result.aiRewritten,
        initiatedByUserId: admin.id,
      })

      let published = null
      if (feed.autoPublish) {
        published = await this.executePublishScrapedEntity(admin, job, result.aiRewritten)
      }

      feed.lastRunAt = DateTime.now()
      feed.lastRunStatus = 'success'
      feed.lastRunMessage = `Scraped & processed ${result.rawExtracted.wordCount} words from ${feed.sourceUrl}. Published: ${published ? published.title : 'Preview saved'}`
      feed.totalRunsCount = (feed.totalRunsCount || 0) + 1
      await feed.save()

      await eventLoggerService.log({
        event: 'AI_CRON_FEED_EXECUTED',
        category: 'ai_scraper',
        severity: 'info',
        actorId: admin.id,
        actor: admin.email,
        targetType: 'ai_scrape_cron_feed',
        targetId: feed.id,
        ip: request.ip(),
        details: `Triggered manual run of AI cron feed "${feed.name}". Status: SUCCESS.`,
      })

      return response.ok({
        message: `Cron feed "${feed.name}" executed successfully! Content synthesized and updated.`,
        feed: feed.serialize(),
        job: job.serialize(),
        published,
      })
    } catch (e: any) {
      feed.lastRunAt = DateTime.now()
      feed.lastRunStatus = 'failed'
      feed.lastRunMessage = e.message
      await feed.save()

      return response.status(500).json({
        error: `Cron feed execution failed: ${e.message}`,
        feed: feed.serialize(),
      })
    }
  }

  /**
   * Toggle Cron Feed Active / Paused
   * PATCH /api/v1/admin/ai-scraper/cron-feeds/:id/toggle
   */
  public async toggleCronFeed({ auth, params, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const feed = await AiScrapeCronFeed.findOrFail(params.id)

    feed.isActive = request.input('isActive') !== undefined ? Boolean(request.input('isActive')) : !feed.isActive
    await feed.save()

    await eventLoggerService.log({
      event: feed.isActive ? 'AI_CRON_FEED_ENABLED' : 'AI_CRON_FEED_PAUSED',
      category: 'ai_scraper',
      severity: 'info',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ai_scrape_cron_feed',
      targetId: feed.id,
      ip: request.ip(),
      details: `${feed.isActive ? 'Enabled' : 'Paused'} automated AI cron feed "${feed.name}"`,
    })

    return response.ok({
      message: `Cron feed "${feed.name}" is now ${feed.isActive ? 'ACTIVE' : 'PAUSED'}`,
      feed: feed.serialize(),
    })
  }

  /**
   * Delete Cron Feed
   * DELETE /api/v1/admin/ai-scraper/cron-feeds/:id
   */
  public async deleteCronFeed({ auth, params, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const feed = await AiScrapeCronFeed.findOrFail(params.id)
    const name = feed.name
    await feed.delete()

    await eventLoggerService.log({
      event: 'AI_CRON_FEED_DELETED',
      category: 'ai_scraper',
      severity: 'warning',
      actorId: admin.id,
      actor: admin.email,
      targetType: 'ai_scrape_cron_feed',
      targetId: params.id,
      ip: request.ip(),
      details: `Deleted automated AI cron feed "${name}" (#${params.id})`,
    })

    return response.ok({
      message: `Cron feed "${name}" deleted`,
      id: Number(params.id),
    })
  }

  /**
   * Run Core Autonomous Pipeline On-Demand
   * POST /api/v1/admin/ai-scraper/run-core-pipeline
   * Body: { pipeline: 'igdb' | 'isitcracked' }
   */
  public async runCorePipeline({ auth, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    const pipeline = String(request.input('pipeline', '')).toLowerCase()

    if (pipeline === 'igdb') {
      const syncResult = await igdbService.syncBatchGamesFromIgdb(40)
      const trailerResult = await igdbService.syncMissingTrailersForGames(25)

      let feed = await AiScrapeCronFeed.query().whereILike('source_url', '%igdb%').first()
      if (!feed) {
        feed = await AiScrapeCronFeed.create({
          name: 'IGDB PC Games Catalog Ingestion & Specs Sync',
          feedType: 'game' as const,
          cronExpression: '0 0 * * *',
          sourceUrl: 'https://api.igdb.com/v4/games',
          targetType: 'game',
          aiPersona: 'friendly_gamer',
          customInstructions: 'Fetch popular, upcoming, and top-rated PC releases from official IGDB API, download artwork/covers, extract developer/publisher, calculate hardware tiers, and persist to GamerBase database.',
          isActive: true,
          autoPublish: true,
          totalRunsCount: 0,
        })
      }
      feed.lastRunAt = DateTime.now()
      feed.lastRunStatus = 'success'
      feed.lastRunMessage = `IGDB Sync: Discovered and persisted ${syncResult.newlyPersistedCount} unpersisted games (${syncResult.cracksSyncedCount} crack statuses synced) into GamerBase database catalog.`
      feed.totalRunsCount = (feed.totalRunsCount || 0) + 1
      await feed.save()

      const job = await AiScrapeJob.create({
        sourceUrl: 'https://api.igdb.com/v4/games',
        targetType: 'game',
        aiPersona: 'friendly_gamer',
        status: 'published',
        rawExtracted: {
          pageTitle: `IGDB API Catalog Sync (${syncResult.count} games)`,
          wordCount: syncResult.count * 30,
          syncedGames: syncResult.games,
        },
        aiRewritten: {
          title: `IGDB Catalog Sync: ${syncResult.newlyPersistedCount} New Games Persisted`,
          summary: `Discovered and synchronized ${syncResult.newlyPersistedCount} unpersisted PC titles (${syncResult.cracksSyncedCount} crack statuses synced) from IGDB & IsItCracked.`,
        },
        createdEntityType: 'game',
        createdEntityId: syncResult.games[0]?.id || 0,
        initiatedByUserId: admin.id,
      })

      await eventLoggerService.log({
        event: 'AI_CRON_FEED_EXECUTED',
        category: 'ai_scraper',
        severity: 'info',
        actorId: admin.id,
        actor: admin.email,
        targetType: 'ai_scrape_cron_feed',
        targetId: feed.id,
        ip: request.ip(),
        details: `Ran core pipeline IGDB sync: persisted ${syncResult.newlyPersistedCount} unpersisted games, synced ${syncResult.cracksSyncedCount} crack statuses, ${trailerResult.trailersAdded} YouTube trailers.`,
      })

      return response.ok({
        message: `Discovered and persisted ${syncResult.newlyPersistedCount} unpersisted games, synced ${syncResult.cracksSyncedCount} crack statuses, and added ${trailerResult.trailersAdded} YouTube trailers!`,
        count: syncResult.count,
        newlyPersistedCount: syncResult.newlyPersistedCount,
        cracksSyncedCount: syncResult.cracksSyncedCount,
        games: syncResult.games,
        feed: feed.serialize(),
        job: job.serialize(),
      })
    }

    if (pipeline === 'isitcracked') {
      // 1. Check and sync all persisted games in DB (prioritizing uncracked/unchecked)
      const checkResult = await igdbService.syncCracksForPersistedGames(50)

      // 2. Scrape live IsItCracked feed for any new scene updates
      const result = await AiIntelligenceService.scrapeAndRewriteUrl({
        sourceUrl: 'https://isitcracked.com/',
        targetType: 'crack_status',
        aiPersona: 'drm_watcher',
        customInstructions: 'Extract latest releases, crack status (cracked, uncracked, drm_free), scene release groups (FLT, RUNE, EMPRESS), DRM protection type, and crack dates. Match and persist with games catalog.',
      })

      const job = await AiScrapeJob.create({
        sourceUrl: 'https://isitcracked.com/',
        targetType: 'crack_status',
        aiPersona: 'drm_watcher',
        status: 'preview_ready',
        rawExtracted: result.rawExtracted,
        aiRewritten: result.aiRewritten,
        initiatedByUserId: admin.id,
      })

      const published = await this.executePublishScrapedEntity(admin, job, result.aiRewritten)

      let feed = await AiScrapeCronFeed.query().whereILike('source_url', '%isitcracked%').first()
      if (!feed) {
        feed = await AiScrapeCronFeed.create({
          name: 'IsItCracked.com Live Crack Status & DRM Tracker',
          feedType: 'crack_status' as const,
          cronExpression: '30 * * * *',
          sourceUrl: 'https://isitcracked.com/',
          targetType: 'crack_status',
          aiPersona: 'drm_watcher',
          customInstructions: 'Extract latest releases, crack status (cracked, uncracked, drm_free), scene release groups (FLT, RUNE, EMPRESS), DRM protection type, and crack dates. Match and persist with games catalog.',
          isActive: true,
          autoPublish: true,
          totalRunsCount: 0,
        })
      }
      const cracksCount = Array.isArray(result.aiRewritten?.crackData?.cracksList)
        ? result.aiRewritten.crackData.cracksList.length
        : 1
      feed.lastRunAt = DateTime.now()
      feed.lastRunStatus = 'success'
      feed.lastRunMessage = `IsItCracked Sync: Checked ${checkResult.checkedCount} persisted games (${checkResult.updatedCount} updated). Synchronized ${cracksCount} live telemetry releases.`
      feed.totalRunsCount = (feed.totalRunsCount || 0) + 1
      await feed.save()

      await eventLoggerService.log({
        event: 'AI_CRON_FEED_EXECUTED',
        category: 'ai_scraper',
        severity: 'info',
        actorId: admin.id,
        actor: admin.email,
        targetType: 'ai_scrape_cron_feed',
        targetId: feed.id,
        ip: request.ip(),
        details: feed.lastRunMessage,
      })

      return response.ok({
        message: feed.lastRunMessage,
        count: cracksCount,
        checkedCount: checkResult.checkedCount,
        updatedCount: checkResult.updatedCount,
        feed: feed.serialize(),
        job: job.serialize(),
        published,
      })
    }

    if (pipeline === 'benchmark') {
      const count = await aiCronSchedulerService.syncBenchmarkTelemetryForGames(5)
      let feed = await AiScrapeCronFeed.query().where('feedType', 'benchmark').first()
      if (!feed) {
        feed = await AiScrapeCronFeed.create({
          name: 'GPU Telemetry & 1% Low Frametime Benchmark Aggregator',
          feedType: 'benchmark' as const,
          cronExpression: '15 * * * *',
          sourceUrl: 'https://gamerbase.co/community/benchmarks/rtx-40-series-frametimes',
          targetType: 'benchmark',
          aiPersona: 'rig_benchmarker',
          customInstructions: 'Extract 1440p and 4K average and 1% low FPS telemetry for RTX 4070/4080/4090 and RX 7800 XT.',
          isActive: true,
          autoPublish: true,
          totalRunsCount: 0,
        })
      }
      feed.lastRunAt = DateTime.now()
      feed.lastRunStatus = 'success'
      feed.lastRunMessage = `Benchmark Sync: Successfully generated and verified benchmark telemetry for ${count} catalog games.`
      feed.totalRunsCount = (feed.totalRunsCount || 0) + 1
      await feed.save()

      return response.ok({
        message: feed.lastRunMessage,
        count,
        feed: feed.serialize(),
      })
    }

    return response.badRequest({ error: 'Unknown pipeline. Supported: igdb, isitcracked, benchmark' })
  }
}
