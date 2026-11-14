import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Game from '#models/game'

export type TriviaCategory = 'trivia' | 'easter_egg' | 'development' | 'lore'

export default class GameTrivia extends BaseModel {
  public static table = 'game_trivia'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare gameId: number

  @column()
  declare userId: number | null

  @column()
  declare category: TriviaCategory

  @column()
  declare title: string | null

  @column()
  declare content: string

  @column()
  declare upvotes: number

  @column()
  declare isVerified: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, { foreignKey: 'userId' })
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Game, { foreignKey: 'gameId' })
  declare game: BelongsTo<typeof Game>
}
