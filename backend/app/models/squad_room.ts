import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Game from '#models/game'
import SquadRoomMember from '#models/squad_room_member'
import SquadRoomMessage from '#models/squad_room_message'

export default class SquadRoom extends BaseModel {
  public static table = 'squad_rooms'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare creatorUserId: number

  @column()
  declare creatorName: string

  @column()
  declare creatorAvatarUrl: string | null

  @column()
  declare gameName: string

  @column()
  declare gameSlug: string | null

  @column()
  declare gameId: number | null

  @column()
  declare gameCoverUrl: string | null

  @column()
  declare title: string

  @column()
  declare description: string | null

  @column()
  declare country: string

  @column()
  declare countryCode: string

  @column()
  declare language: string

  @column()
  declare platform: string

  @column()
  declare maxPlayers: number

  @column()
  declare currentPlayers: number

  @column()
  declare micRequired: boolean

  @column()
  declare voiceChannel: string

  @column()
  declare playstyle: string

  @column()
  declare rankTier: string | null

  @column()
  declare hostInGameId: string | null

  @column()
  declare hostDiscordTag: string | null

  @column()
  declare roomCode: string | null

  @column()
  declare status: 'open' | 'full' | 'in_game' | 'closed'

  @column.dateTime()
  declare expiresAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, {
    foreignKey: 'creatorUserId',
  })
  declare creator: BelongsTo<typeof User>

  @belongsTo(() => Game, {
    foreignKey: 'gameId',
  })
  declare game: BelongsTo<typeof Game>

  @hasMany(() => SquadRoomMember, {
    foreignKey: 'roomId',
  })
  declare members: HasMany<typeof SquadRoomMember>

  @hasMany(() => SquadRoomMessage, {
    foreignKey: 'roomId',
  })
  declare messages: HasMany<typeof SquadRoomMessage>
}
