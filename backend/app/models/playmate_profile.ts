import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class PlaymateProfile extends BaseModel {
  public static table = 'playmate_profiles'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare displayName: string

  @column()
  declare avatarUrl: string | null

  @column()
  declare country: string | null

  @column()
  declare countryCode: string | null

  @column()
  declare language: string | null

  @column()
  declare bio: string | null

  @column()
  declare pubgId: string | null

  @column()
  declare steamId: string | null

  @column()
  declare riotId: string | null

  @column()
  declare discordTag: string | null

  @column()
  declare epicGamesId: string | null

  @column()
  declare xboxGamertag: string | null

  @column()
  declare psnId: string | null

  @column({
    prepare: (value: any) => (value ? JSON.stringify(value) : null),
    consume: (value: any) => {
      if (!value) return []
      if (typeof value === 'string') {
        try {
          return JSON.parse(value)
        } catch {
          return []
        }
      }
      return value
    },
  })
  declare favoriteGames: string[] | null

  @column()
  declare playstyle: string

  @column()
  declare micPreferred: boolean

  @column()
  declare isLookingForSquad: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, {
    foreignKey: 'userId',
  })
  declare user: BelongsTo<typeof User>
}
