import vine from '@vinejs/vine'

export const setWatchlistValidator = vine.compile(
  vine.object({
    status: vine.enum(['plan_to_play', 'playing', 'completed', 'on_hold', 'dropped', 'favorite']).optional(),
    gameId: vine.number().optional(),
    gameSlug: vine.string().trim().optional(),
    rating: vine.number().min(1).max(10).optional(),
    platform: vine.string().trim().maxLength(50).optional(),
    hoursPlayed: vine.number().min(0).max(99999).optional(),
    notes: vine.string().trim().maxLength(2000).optional(),
  })
)

export const createReviewValidator = vine.compile(
  vine.object({
    rating: vine.number().min(1).max(10),
    title: vine.string().trim().maxLength(200).optional(),
    content: vine.string().trim().minLength(5).maxLength(10000),
    isSpoiler: vine.boolean().optional(),
    platform: vine.string().trim().maxLength(50).optional(),
    hoursPlayed: vine.number().min(0).max(99999).optional(),
  })
)

export const reviewVoteValidator = vine.compile(
  vine.object({
    isHelpful: vine.boolean(),
  })
)

export const createTriviaValidator = vine.compile(
  vine.object({
    category: vine.enum(['trivia', 'easter_egg', 'development', 'lore']).optional(),
    title: vine.string().trim().maxLength(200).optional(),
    content: vine.string().trim().minLength(10).maxLength(2000),
  })
)
