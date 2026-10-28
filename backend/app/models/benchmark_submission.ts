import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Game from '#models/game'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import User from '#models/user'

export default class BenchmarkSubmission extends BaseModel {
  public static table = 'crowdsourced_benchmarks'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare gameId: number

  @column()
  declare cpuId: number

  @column()
  declare gpuId: number

  @column()
  declare userId: number | null

  @column()
  declare ramGb: number

  @column()
  declare resolution: '1080p' | '1440p' | '4k'

  @column()
  declare graphicsPreset: 'low' | 'medium' | 'high' | 'ultra'

  @column()
  declare avgFps: number

  @column({ columnName: 'min_fps_1percent' })
  declare minFps1Percent: number

  @column({ columnName: 'min_fps_01percent' })
  declare minFps01Percent: number

  @column()
  declare os: string | null

  @column()
  declare isVerified: boolean

  @column()
  declare notes: string | null

  @column()
  declare upvotesCount: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => Game, { foreignKey: 'gameId' })
  declare game: BelongsTo<typeof Game>

  @belongsTo(() => HardwareCpu, { foreignKey: 'cpuId' })
  declare cpu: BelongsTo<typeof HardwareCpu>

  @belongsTo(() => HardwareGpu, { foreignKey: 'gpuId' })
  declare gpu: BelongsTo<typeof HardwareGpu>

  @belongsTo(() => User, { foreignKey: 'userId' })
  declare user: BelongsTo<typeof User>
}
