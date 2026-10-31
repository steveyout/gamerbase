import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class EventLog extends BaseModel {
  public static table = 'event_logs'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare event: string

  @column()
  declare category: string

  @column()
  declare severity: 'info' | 'warning' | 'error'

  @column()
  declare actorId: number | null

  @column()
  declare actor: string

  @column()
  declare targetType: string | null

  @column()
  declare targetId: string | null

  @column()
  declare ip: string

  @column()
  declare details: string

  @column({
    prepare: (value) => (value ? (typeof value === 'string' ? value : JSON.stringify(value)) : null),
    consume: (value) => (typeof value === 'string' ? JSON.parse(value) : value),
  })
  declare metadata: Record<string, any> | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @belongsTo(() => User, { foreignKey: 'actorId' })
  declare actorUser: BelongsTo<typeof User>
}
