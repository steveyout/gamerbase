import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import CommunityPost from '#models/community_post'
import User from '#models/user'

export default class CommunityComment extends BaseModel {
  public static table = 'community_comments'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare postId: number

  @column()
  declare parentId: number | null

  @column()
  declare userId: number

  @column()
  declare content: string

  @column()
  declare path: string // e.g. "00001.00003" for hierarchical materialized path ordering

  @column()
  declare depth: number

  @column()
  declare upvotesCount: number

  @column()
  declare downvotesCount: number

  @column()
  declare score: number

  @column()
  declare isDeleted: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => CommunityPost, { foreignKey: 'postId' })
  declare post: BelongsTo<typeof CommunityPost>

  @belongsTo(() => User, { foreignKey: 'userId' })
  declare author: BelongsTo<typeof User>

  @belongsTo(() => CommunityComment, { foreignKey: 'parentId' })
  declare parent: BelongsTo<typeof CommunityComment>

  @hasMany(() => CommunityComment, { foreignKey: 'parentId' })
  declare replies: HasMany<typeof CommunityComment>
}
