import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class DropdownOption extends BaseModel {
  public static table = 'dropdown_options'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare category: string

  @column()
  declare label: string

  @column()
  declare value: string

  @column()
  declare description: string | null

  @column()
  declare isSeeded: boolean

  @column()
  declare createdBy: number | null

  @column()
  declare sortOrder: number

  @column()
  declare isActive: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, { foreignKey: 'createdBy' })
  declare creator: BelongsTo<typeof User>
}
