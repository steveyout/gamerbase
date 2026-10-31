import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class SystemBackup extends BaseModel {
  public static table = 'system_backups'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare backupKey: string

  @column()
  declare filename: string

  @column()
  declare sizeBytes: number

  @column()
  declare sizeLabel: string

  @column()
  declare backupType: string

  @column()
  declare tablesCount: number

  @column()
  declare recordsCount: number

  @column()
  declare checksum: string

  @column()
  declare status: string

  @column()
  declare createdBy: number | null

  @column()
  declare notes: string | null

  @column({
    prepare: (value) => (value ? (typeof value === 'string' ? value : JSON.stringify(value)) : null),
    consume: (value) => (typeof value === 'string' ? JSON.parse(value) : value),
  })
  declare snapshotMeta: Record<string, any> | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @belongsTo(() => User, { foreignKey: 'createdBy' })
  declare creator: BelongsTo<typeof User>
}
