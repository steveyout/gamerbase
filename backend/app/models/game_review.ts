import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Game from '#models/game'
import GameReviewVote from '#models/game_review_vote'

export default class GameReview extends BaseModel {
  public static table = 'game_reviews'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare gameId: number

  @column()
  declare rating: number // 1 to 10

  @column()
  declare title: string | null

  @column()
  declare content: string

  @column()
  declare isSpoiler: boolean

  @column()
  declare platform: string | null

  @column()
  declare hoursPlayed: number | null

  @column()
  declare helpfulCount: number

  @column()
  declare unhelpfulCount: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, { foreignKey: 'userId' })
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Game, { foreignKey: 'gameId' })
  declare game: BelongsTo<typeof Game>

  @hasMany(() => GameReviewVote, { foreignKey: 'reviewId' })
  declare votes: HasMany<typeof GameReviewVote>
}
