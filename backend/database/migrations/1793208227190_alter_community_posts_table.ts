import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'community_posts'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .integer('game_id')
        .unsigned()
        .references('id')
        .inTable('games')
        .onDelete('CASCADE')
        .nullable()
      table.string('category', 50).notNullable().defaultTo('general')
      table.integer('helpful_reactions_count').notNullable().defaultTo(0)
      table.boolean('is_solution').notNullable().defaultTo(false)

      table.index(['game_id'])
      table.index(['category'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['game_id'])
      table.dropColumn('game_id')
      table.dropColumn('category')
      table.dropColumn('helpful_reactions_count')
      table.dropColumn('is_solution')
    })
  }
}
