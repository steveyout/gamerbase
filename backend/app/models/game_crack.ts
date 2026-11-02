import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Game from '#models/game'

export default class GameCrack extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare gameId: number | null

  @column()
  declare gameTitle: string

  @column()
  declare slug: string

  @column()
  declare drmProtection: string

  @column()
  declare status: 'cracked' | 'uncracked' | 'drm_free'

  @column()
  declare sceneGroup: string | null

  @column.date()
  declare crackDate: DateTime | null

  @column()
  declare daysUntilCrack: string | null

  @column()
  declare performanceImpact: string | null

  @column()
  declare notes: string | null

  @column.dateTime()
  declare checkedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => Game)
  declare game: BelongsTo<typeof Game>
}
