import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Game from '#models/game'
import CrackSubmissionVote from '#models/crack_submission_vote'

export default class CrackSubmission extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare gameId: number | null

  @column()
  declare gameTitle: string

  @column()
  declare slug: string

  @column()
  declare proposedStatus: 'cracked' | 'uncracked' | 'drm_free'

  @column()
  declare drmProtection: string

  @column()
  declare sceneGroup: string | null

  @column.date()
  declare crackDate: DateTime | null

  @column()
  declare proofUrl: string | null

  @column()
  declare notes: string | null

  @column()
  declare upvotesCount: number

  @column()
  declare downvotesCount: number

  @column()
  declare score: number

  @column()
  declare verificationStatus: 'pending' | 'verified' | 'rejected'

  @column()
  declare karmaAwarded: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, {
    foreignKey: 'userId',
  })
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Game, {
    foreignKey: 'gameId',
  })
  declare game: BelongsTo<typeof Game>

  @hasMany(() => CrackSubmissionVote, {
    foreignKey: 'submissionId',
  })
  declare votes: HasMany<typeof CrackSubmissionVote>
}
