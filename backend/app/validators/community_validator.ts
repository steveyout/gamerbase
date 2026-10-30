import vine from '@vinejs/vine'

export const createPostValidator = vine.compile(
  vine.object({
    boardSlug: vine.string().maxLength(100),
    title: vine.string().trim().minLength(5).maxLength(300),
    content: vine.string().trim().minLength(10).maxLength(40000),
    type: vine.enum(['text', 'link', 'image', 'poll'] as const).optional(),
    mediaUrl: vine.string().url().optional(),
    gameId: vine.number().positive().nullable().optional(),
    gameSlug: vine.string().trim().nullable().optional(),
    category: vine.string().trim().maxLength(100).optional(),
    turnstileToken: vine.string().optional(),
  })
)

export const createCommentValidator = vine.compile(
  vine.object({
    content: vine.string().trim().minLength(1).maxLength(10000),
    parentId: vine.number().positive().nullable().optional(),
    turnstileToken: vine.string().optional(),
  })
)

export const voteValidator = vine.compile(
  vine.object({
    voteableType: vine.enum(['post', 'comment'] as const),
    voteableId: vine.number().positive(),
    value: vine.enum([1, -1] as const),
  })
)
