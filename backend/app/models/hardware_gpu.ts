import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import BenchmarkSubmission from '#models/benchmark_submission'

export default class HardwareGpu extends BaseModel {
  public static table = 'hardware_gpus'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare brand: 'NVIDIA' | 'AMD' | 'Intel'

  @column()
  declare model: string

  @column()
  declare architecture: string | null

  @column()
  declare vramMb: number

  @column()
  declare memoryType: string | null

  @column()
  declare tdpWatts: number

  @column()
  declare syntheticTier: number // 1 - 100 tier

  @column()
  declare syntheticScore: number

  @column()
  declare directXLevel: string

  @column()
  declare releaseYear: number | null

  @column()
  declare affiliateUrl: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @hasMany(() => BenchmarkSubmission, { foreignKey: 'gpuId' })
  declare benchmarks: HasMany<typeof BenchmarkSubmission>
}
