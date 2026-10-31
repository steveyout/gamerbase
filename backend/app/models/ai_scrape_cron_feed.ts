import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class AiScrapeCronFeed extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare feedType: 'crack_status' | 'voice_cast_and_trailers' | 'benchmark' | 'community_post' | 'game'

  @column()
  declare cronExpression: string

  @column()
  declare sourceUrl: string

  @column()
  declare targetType: string

  @column()
  declare aiPersona: string

  @column()
  declare customInstructions: string | null

  @column()
  declare isActive: boolean

  @column()
  declare autoPublish: boolean

  @column.dateTime()
  declare lastRunAt: DateTime | null

  @column()
  declare lastRunStatus: string | null

  @column()
  declare lastRunMessage: string | null

  @column()
  declare totalRunsCount: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
