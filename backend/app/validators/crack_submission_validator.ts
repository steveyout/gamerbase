import vine from '@vinejs/vine'

export const createCrackSubmissionValidator = vine.compile(
  vine.object({
    gameTitle: vine.string().trim().minLength(2).maxLength(255),
    proposedStatus: vine.enum(['cracked', 'uncracked', 'drm_free'] as const),
    drmProtection: vine.string().trim().maxLength(255).optional(),
    sceneGroup: vine.string().trim().maxLength(100).optional(),
    crackDate: vine.string().trim().optional(),
    proofUrl: vine.string().trim().maxLength(500).optional(),
    notes: vine.string().trim().maxLength(2000).optional(),
  })
)

export const voteCrackSubmissionValidator = vine.compile(
  vine.object({
    voteType: vine.enum(['verify', 'flag_fake'] as const),
    reason: vine.string().trim().maxLength(255).optional(),
  })
)
