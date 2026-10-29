import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { type AccessToken, DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import BenchmarkSubmission from '#models/benchmark_submission'

export default class User extends compose(BaseModel, withAuthFinder(hash)) {
  static accessTokens = DbAccessTokensProvider.forModel(User)
  declare currentAccessToken?: AccessToken

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare fullName: string | null

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare role: 'user' | 'moderator' | 'admin'

  @column()
  declare karma: number

  @column()
  declare avatarUrl: string | null

  @column({
    prepare: (value) => (value ? (typeof value === 'string' ? value : JSON.stringify(value)) : null),
    consume: (value) => (typeof value === 'string' ? JSON.parse(value) : value),
  })
  declare hardwareProfile: {
    cpuId?: number
    cpuModel?: string
    gpuId?: number
    gpuModel?: string
    ramGb?: number
  } | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @hasMany(() => CommunityPost)
  declare posts: HasMany<typeof CommunityPost>

  @hasMany(() => CommunityComment)
  declare comments: HasMany<typeof CommunityComment>

  @hasMany(() => BenchmarkSubmission)
  declare benchmarks: HasMany<typeof BenchmarkSubmission>

  get initials() {
    const [first, last] = this.fullName ? this.fullName.split(' ') : this.email.split('@')
    if (first && last) {
      return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
    }
    return `${first.slice(0, 2)}`.toUpperCase()
  }

  get isAdmin(): boolean {
    return this.role === 'admin'
  }

  get isModerator(): boolean {
    return this.role === 'moderator' || this.role === 'admin'
  }
}
