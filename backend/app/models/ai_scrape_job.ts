import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class AiScrapeJob extends BaseModel {
  public static table = 'ai_scrape_jobs'

  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'source_url' })
  declare sourceUrl: string

  @column({ columnName: 'target_type' })
  declare targetType: 'community_post' | 'game' | 'crack_status' | 'benchmark' | 'voice_cast_and_trailers'

  @column({ columnName: 'ai_persona' })
  declare aiPersona: string

  @column()
  declare status: string

  @column({
    columnName: 'raw_extracted',
    prepare: (value: any) => (value && typeof value === 'object' ? JSON.stringify(value) : value),
    consume: (value: any) => (typeof value === 'string' ? JSON.parse(value) : value),
  })
  declare rawExtracted: Record<string, any> | null

  @column({
    columnName: 'ai_rewritten',
    prepare: (value: any) => (value && typeof value === 'object' ? JSON.stringify(value) : value),
    consume: (value: any) => (typeof value === 'string' ? JSON.parse(value) : value),
  })
  declare aiRewritten: Record<string, any> | null

  @column({ columnName: 'created_entity_id' })
  declare createdEntityId: number | null

  @column({ columnName: 'created_entity_type' })
  declare createdEntityType: string | null

  @column({ columnName: 'initiated_by_user_id' })
  declare initiatedByUserId: number | null

  @column({ columnName: 'error_message' })
  declare errorMessage: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
