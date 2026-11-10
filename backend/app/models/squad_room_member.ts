import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import SquadRoom from '#models/squad_room'

export default class SquadRoomMember extends BaseModel {
  public static table = 'squad_room_members'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare roomId: number

  @column()
  declare userId: number | null

  @column()
  declare role: 'host' | 'member'

  @column()
  declare displayName: string

  @column()
  declare avatarUrl: string | null

  @column()
  declare inGameId: string | null

  @column()
  declare discordTag: string | null

  @column()
  declare micAvailable: boolean

  @column()
  declare status: 'ready' | 'reserved'

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => SquadRoom, {
    foreignKey: 'roomId',
  })
  declare room: BelongsTo<typeof SquadRoom>

  @belongsTo(() => User, {
    foreignKey: 'userId',
  })
  declare user: BelongsTo<typeof User>
}
