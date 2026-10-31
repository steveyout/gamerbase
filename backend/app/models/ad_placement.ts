import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class AdPlacement extends BaseModel {
  public static table = 'ad_placements'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare title: string

  @column({ columnName: 'sponsor_name' })
  declare sponsorName: string

  @column({ columnName: 'placement_zone' })
  declare placementZone: string

  @column({ columnName: 'ad_format' })
  declare adFormat: string

  @column()
  declare headline: string | null

  @column()
  declare description: string | null

  @column({ columnName: 'image_url' })
  declare imageUrl: string | null

  @column({ columnName: 'target_url' })
  declare targetUrl: string

  @column({ columnName: 'cta_text' })
  declare ctaText: string

  @column({ columnName: 'badge_text' })
  declare badgeText: string | null

  @column({ columnName: 'accent_color' })
  declare accentColor: string | null

  @column({ columnName: 'impressions_count' })
  declare impressionsCount: number

  @column({ columnName: 'clicks_count' })
  declare clicksCount: number

  @column()
  declare priority: number

  @column({ columnName: 'is_active' })
  declare isActive: boolean

  @column.dateTime({ columnName: 'starts_at' })
  declare startsAt: DateTime | null

  @column.dateTime({ columnName: 'expires_at' })
  declare expiresAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
