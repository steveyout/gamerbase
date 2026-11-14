import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Game from '#models/game'

export type WatchlistStatus =
  | 'plan_to_play'
  | 'playing'
  | 'completed'
  | 'on_hold'
  | 'dropped'
  | 'favorite'

export default class GameWatchlist extends BaseModel {
  public static table = 'game_watchlists'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare gameId: number

  @column()
  declare status: WatchlistStatus

  @column()
  declare rating: number | null

  @column()
  declare platform: string | null

  @column()
  declare hoursPlayed: number

  @column()
  declare notes: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, { foreignKey: 'userId' })
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Game, { foreignKey: 'gameId' })
  declare game: BelongsTo<typeof Game>
}
