import { DateTime } from 'luxon'
import { BaseModel, column, hasMany, hasOne } from '@adonisjs/lucid/orm'
import type { HasMany, HasOne } from '@adonisjs/lucid/types/relations'
import GameRequirement from '#models/game_requirement'
import BenchmarkSubmission from '#models/benchmark_submission'
import GameCrack from '#models/game_crack'
import GameWatchlist from '#models/game_watchlist'
import GameReview from '#models/game_review'
import GameTrivia from '#models/game_trivia'

export default class Game extends BaseModel {
  public static table = 'games'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare title: string

  @column()
  declare slug: string

  @column()
  declare description: string | null

  @column.date()
  declare releaseDate: DateTime | null

  @column()
  declare genre: string | null

  @column()
  declare developer: string | null

  @column()
  declare publisher: string | null

  @column()
  declare coverUrl: string | null

  @column()
  declare bannerUrl: string | null

  @column()
  declare metacriticScore: number | null

  @column()
  declare userRating: number

  @column()
  declare ratingCount: number

  @column()
  declare igdbId: number | null

  @column({
    prepare: (value) => (value ? (typeof value === 'object' ? JSON.stringify(value) : value) : null),
    consume: (value) => (typeof value === 'string' ? JSON.parse(value) : value || null),
  })
  declare igdbMeta: Record<string, any> | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @hasMany(() => GameRequirement, { foreignKey: 'gameId' })
  declare requirements: HasMany<typeof GameRequirement>

  @hasMany(() => BenchmarkSubmission, { foreignKey: 'gameId' })
  declare benchmarks: HasMany<typeof BenchmarkSubmission>

  @hasOne(() => GameCrack, { foreignKey: 'gameId' })
  declare crack: HasOne<typeof GameCrack>

  @hasMany(() => GameWatchlist, { foreignKey: 'gameId' })
  declare watchlists: HasMany<typeof GameWatchlist>

  @hasMany(() => GameReview, { foreignKey: 'gameId' })
  declare reviews: HasMany<typeof GameReview>

  @hasMany(() => GameTrivia, { foreignKey: 'gameId' })
  declare trivia: HasMany<typeof GameTrivia>
}
