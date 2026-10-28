import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import BenchmarkSubmission from '#models/benchmark_submission'

export default class HardwareCpu extends BaseModel {
  public static table = 'hardware_cpus'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare brand: 'Intel' | 'AMD' | 'Apple'

  @column()
  declare model: string

  @column()
  declare socket: string | null

  @column()
  declare cores: number

  @column()
  declare threads: number

  @column()
  declare baseClockGhz: number

  @column()
  declare boostClockGhz: number

  @column()
  declare tdpWatts: number

  @column()
  declare syntheticTier: number // 1 - 100 benchmark tier

  @column()
  declare singleThreadScore: number

  @column()
  declare multiThreadScore: number

  @column()
  declare releaseYear: number | null

  @column()
  declare affiliateUrl: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @hasMany(() => BenchmarkSubmission, { foreignKey: 'cpuId' })
  declare benchmarks: HasMany<typeof BenchmarkSubmission>
}
