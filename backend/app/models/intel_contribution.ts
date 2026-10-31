import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class IntelContribution extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare gameSlug: string

  @column()
  declare contributionType: 'voice_cast' | 'trailer'

  @column()
  declare characterName: string | null

  @column()
  declare actorName: string | null

  @column()
  declare roleType: string | null

  @column()
  declare actorAvatarUrl: string | null

  @column()
  declare trailerTitle: string | null

  @column()
  declare youtubeId: string | null

  @column()
  declare trailerType: string | null

  @column()
  declare duration: string | null

  @column()
  declare sourceUrl: string | null

  @column()
  declare notes: string | null

  @column()
  declare userId: number | null

  @column()
  declare contributorName: string | null

  @column()
  declare status: 'pending' | 'approved' | 'rejected'

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>
}
