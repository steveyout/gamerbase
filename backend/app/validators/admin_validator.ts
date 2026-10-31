import vine from '@vinejs/vine'

export const updateUserRoleValidator = vine.compile(
  vine.object({
    role: vine.enum(['user', 'moderator', 'admin'] as const),
  })
)

export const banUserValidator = vine.compile(
  vine.object({
    isBanned: vine.boolean(),
    banReason: vine.string().trim().maxLength(500).nullable().optional(),
  })
)

export const syncIgdbValidator = vine.compile(
  vine.object({
    igdbId: vine.number().positive().optional(),
    title: vine.string().trim().minLength(1).maxLength(200).optional(),
    searchOnly: vine.boolean().optional(),
  })
)

export const verifyBenchmarkValidator = vine.compile(
  vine.object({
    isVerified: vine.boolean(),
  })
)

export const upsertCrackValidator = vine.compile(
  vine.object({
    gameTitle: vine.string().trim().minLength(1).maxLength(200),
    slug: vine.string().trim().minLength(1).maxLength(200),
    drmProtection: vine.string().trim().minLength(1).maxLength(100),
    status: vine.enum(['cracked', 'uncracked', 'drm_free'] as const),
    sceneGroup: vine.string().trim().maxLength(100).optional(),
    daysUntilCrack: vine.string().trim().maxLength(50).optional(),
    performanceImpact: vine.string().trim().maxLength(500).optional(),
    notes: vine.string().trim().maxLength(2000).optional(),
  })
)

export const createNotificationValidator = vine.compile(
  vine.object({
    userId: vine.number().positive().nullable().optional(),
    type: vine.enum(['system', 'crack_alert', 'benchmark_verified', 'rank_up', 'discussion_reply'] as const).optional(),
    title: vine.string().trim().minLength(2).maxLength(200),
    message: vine.string().trim().minLength(2).maxLength(2000),
    link: vine.string().trim().maxLength(255).optional(),
  })
)

export const createMassCampaignValidator = vine.compile(
  vine.object({
    title: vine.string().trim().maxLength(250).optional(),
    subject: vine.string().trim().minLength(2).maxLength(250),
    templateId: vine.string().trim().maxLength(80).optional(),
    template: vine.string().trim().maxLength(80).optional(),
    audience: vine.enum([
      'all',
      'all_users',
      'admins',
      'moderators',
      'admins_mods',
      'verified_users',
      'verified_benchmarkers',
      'active_contributors',
      'single',
      'single_recipient',
    ] as const).optional(),
    customRecipient: vine.string().trim().maxLength(255).nullable().optional(),
    singleEmail: vine.string().trim().maxLength(255).nullable().optional(),
    bodyHtml: vine.string().trim().minLength(2).maxLength(20000).optional(),
    message: vine.string().trim().minLength(2).maxLength(20000).optional(),
    channel: vine.enum(['email', 'notification', 'both'] as const).optional(),
  })
)
