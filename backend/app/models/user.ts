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
import GameWatchlist from '#models/game_watchlist'
import GameReview from '#models/game_review'
import crypto from 'node:crypto'

export function toUsernameSlug(nameOrEmail?: string | null): string {
  if (!nameOrEmail) return 'gamer'
  const clean = nameOrEmail.split('@')[0].trim().toLowerCase()
  return clean.replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-')
}

/**
 * Returns a deterministic Gravatar style URL for any user without a custom upload
 */
export function ensureGravatarAvatar(avatarUrl: string | null | undefined, seed: string): string {
  if (avatarUrl && avatarUrl.trim() !== '') {
    // If it's a legacy stock photo or random placeholder, replace with fresh Gravatar
    if (avatarUrl.includes('images.unsplash.com') || avatarUrl.includes('randomuser.me')) {
      const cleanSeed = (seed || 'gamerbase').trim().toLowerCase()
      const hash = crypto.createHash('md5').update(cleanSeed).digest('hex')
      return `https://www.gravatar.com/avatar/${hash}?s=240&d=robohash&r=pg`
    }

    if (
      avatarUrl.startsWith('http://') ||
      avatarUrl.startsWith('https://') ||
      avatarUrl.startsWith('/') ||
      avatarUrl.startsWith('data:')
    ) {
      return avatarUrl
    }
  }

  // Generate deterministic Gravatar MD5 hash based on email / identifier
  const cleanSeed = (seed || 'gamerbase').trim().toLowerCase()
  const hash = crypto.createHash('md5').update(cleanSeed).digest('hex')
  return `https://www.gravatar.com/avatar/${hash}?s=240&d=robohash&r=pg`
}

export default class User extends compose(BaseModel, withAuthFinder(hash)) {
  static accessTokens = DbAccessTokensProvider.forModel(User)
  declare currentAccessToken?: AccessToken

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare fullName: string | null

  @column({
    prepare: (value) => (value ? toUsernameSlug(value) : null),
    consume: (value, _attribute, model: any) => {
      if (value && typeof value === 'string' && value.trim() !== '') {
        return value.replace(/\s+/g, '-').toLowerCase()
      }
      const raw = model?.fullName || model?.email?.split('@')[0] || `gamer-${model?.id || 'base'}`
      return raw.replace(/\s+/g, '-').toLowerCase()
    },
  })
  declare username: string | null

  @column({
    prepare: (value: string) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
    consume: (value: string) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
  })
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare role: 'user' | 'moderator' | 'admin'

  @column()
  declare karma: number

  @column({
    consume: (value, _attribute, model: any) =>
      ensureGravatarAvatar(value, model?.email || model?.fullName || String(model?.id || 'gamer')),
  })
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
    storageType?: string
    resolutionTarget?: string
    displayRefreshRateHz?: number
    motherboard?: string
    cooling?: string
    powerSupply?: string
    os?: string
    targetFramerate?: string
    rigEstimatedScore?: number
    updatedAt?: string
  } | null

  @column({
    consume: (val) => Boolean(val),
  })
  declare isBanned: boolean

  @column({
    consume: (val) => Boolean(val),
  })
  declare isSeeded: boolean

  @column()
  declare bio: string | null

  @column({
    prepare: (value) => (value ? (typeof value === 'string' ? value : JSON.stringify(value)) : null),
    consume: (value) => (typeof value === 'string' ? JSON.parse(value) : value),
  })
  declare notificationSettings: {
    emailNotifications?: boolean
    threadReplyAlerts?: boolean
    crackAlerts?: boolean
    benchmarkVerificationAlerts?: boolean
    portHealthAlertSlugs?: string[]
  } | null

  @column()
  declare banReason: string | null

  @column.dateTime()
  declare bannedAt: DateTime | null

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

  @hasMany(() => GameWatchlist, { foreignKey: 'userId' })
  declare watchlists: HasMany<typeof GameWatchlist>

  @hasMany(() => GameReview, { foreignKey: 'userId' })
  declare reviews: HasMany<typeof GameReview>

  get initials(): string {
    const [first, last] = this.fullName ? this.fullName.split(' ') : this.email.split('@')
    if (first && last) {
      return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
    }
    return `${(first || 'G').slice(0, 2)}`.toUpperCase()
  }

  get gravatar(): string {
    return ensureGravatarAvatar(this.avatarUrl, this.email || this.fullName || String(this.id || 'gamer'))
  }

  get isAdmin(): boolean {
    return this.role === 'admin'
  }

  get isModerator(): boolean {
    return this.role === 'moderator' || this.role === 'admin'
  }
}
