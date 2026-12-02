import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class VoiceActor extends BaseModel {
  public static table = 'voice_actors'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare slug: string

  @column()
  declare shortBio: string | null

  @column()
  declare biography: string | null

  @column()
  declare avatarUrl: string | null

  @column()
  declare wikipediaUrl: string | null

  @column()
  declare wikidataId: string | null

  @column()
  declare notableWorks: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
