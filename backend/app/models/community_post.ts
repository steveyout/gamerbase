import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import CommunityBoard from '#models/community_board'
import User from '#models/user'
import Game from '#models/game'
import CommunityComment from '#models/community_comment'

export default class CommunityPost extends BaseModel {
  public static table = 'community_posts'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare boardId: number

  @column()
  declare gameId: number | null

  @column()
  declare userId: number

  @column()
  declare title: string

  @column()
  declare slug: string

  @column()
  declare content: string

  @column()
  declare category: string // 'performance', 'stutter_fix', 'optimal_settings', 'modding', 'general'

  @column()
  declare type: 'text' | 'link' | 'image' | 'poll'

  @column()
  declare mediaUrl: string | null

  @column()
  declare upvotesCount: number

  @column()
  declare downvotesCount: number

  @column()
  declare helpfulReactionsCount: number

  @column()
  declare isSolution: boolean

  @column()
  declare score: number

  @column()
  declare commentsCount: number

  @column()
  declare hotRank: number

  @column()
  declare isPinned: boolean

  @column()
  declare isLocked: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => CommunityBoard, { foreignKey: 'boardId' })
  declare board: BelongsTo<typeof CommunityBoard>

  @belongsTo(() => Game, { foreignKey: 'gameId' })
  declare game: BelongsTo<typeof Game>

  @belongsTo(() => User, { foreignKey: 'userId' })
  declare author: BelongsTo<typeof User>

  @hasMany(() => CommunityComment, { foreignKey: 'postId' })
  declare comments: HasMany<typeof CommunityComment>
}
