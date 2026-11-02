import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'game_cracks'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.timestamp('checked_at', { useTz: true }).nullable()
      table.index(['checked_at'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropIndex(['checked_at'])
      table.dropColumn('checked_at')
    })
  }
}
