import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class EmailCampaign extends BaseModel {
  public static table = 'email_campaigns'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare subject: string

  @column()
  declare templateId: string

  @column()
  declare audience: 'all_users' | 'admins_mods' | 'verified_benchmarkers' | 'active_contributors' | 'single_recipient'

  @column()
  declare customRecipient: string | null

  @column()
  declare bodyHtml: string

  @column()
  declare channel: 'email' | 'notification' | 'both'

  @column()
  declare status: 'queued' | 'processing' | 'completed' | 'failed'

  @column()
  declare totalRecipients: number

  @column()
  declare sentCount: number

  @column()
  declare failedCount: number

  @column()
  declare jobId: string | null

  @column()
  declare triggeredBy: number | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime()
  declare completedAt: DateTime | null

  @belongsTo(() => User, { foreignKey: 'triggeredBy' })
  declare sender: BelongsTo<typeof User>
}
