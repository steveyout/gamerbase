import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import CommunityPost from '#models/community_post'

export default class CommunityBoard extends BaseModel {
  public static table = 'community_boards'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare slug: string

  @column()
  declare description: string | null

  @column({
    prepare: (value: string[] | null) => (value ? JSON.stringify(value) : null),
    consume: (value: string | string[] | null) => {
      if (!value) return null
      return typeof value === 'string' ? JSON.parse(value) : value
    },
  })
  declare rules: string[] | null

  @column()
  declare subscriberCount: number

  @column()
  declare bannerUrl: string | null

  @column()
  declare iconUrl: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @hasMany(() => CommunityPost, { foreignKey: 'boardId' })
  declare posts: HasMany<typeof CommunityPost>
}
