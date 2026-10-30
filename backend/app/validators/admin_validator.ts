import vine from '@vinejs/vine'

export const updateUserRoleValidator = vine.compile(
  vine.object({
    role: vine.enum(['user', 'moderator', 'admin'] as const),
  })
)

export const syncIgdbValidator = vine.compile(
  vine.object({
    igdbId: vine.number().positive().optional(),
    title: vine.string().trim().minLength(1).maxLength(200).optional(),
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
