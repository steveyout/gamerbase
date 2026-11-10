import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import SquadRoom from '#models/squad_room'

export default class SquadRoomMessage extends BaseModel {
  public static table = 'squad_room_messages'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare roomId: number

  @column()
  declare userId: number | null

  @column()
  declare senderName: string

  @column()
  declare senderAvatarUrl: string | null

  @column()
  declare content: string

  @column()
  declare isSystem: boolean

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
