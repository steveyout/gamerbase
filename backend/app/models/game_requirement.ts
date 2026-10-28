import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Game from '#models/game'

export default class GameRequirement extends BaseModel {
  public static table = 'game_requirements'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare gameId: number

  @column()
  declare tier: 'minimum' | 'recommended' | 'ultra'

  @column()
  declare cpuLabel: string

  @column()
  declare gpuLabel: string

  @column()
  declare cpuTier: number // Target minimum baseline (1-100)

  @column()
  declare gpuTier: number // Target minimum baseline (1-100)

  @column()
  declare minRamGb: number

  @column()
  declare minVramGb: number

  @column()
  declare storageGb: number

  @column()
  declare os: string

  @column()
  declare directX: string

  @column()
  declare targetResolution: '1080p' | '1440p' | '4k'

  @column()
  declare targetFps: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => Game, { foreignKey: 'gameId' })
  declare game: BelongsTo<typeof Game>
}
