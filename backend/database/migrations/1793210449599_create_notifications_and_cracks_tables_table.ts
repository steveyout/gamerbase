import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected notificationsTable = 'notifications'
  protected gameCracksTable = 'game_cracks'

  async up() {
    this.schema.createTable(this.notificationsTable, (table) => {
      table.increments('id').primary()
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .nullable()
      table.string('type', 50).notNullable().defaultTo('system')
      table.string('title', 255).notNullable()
      table.text('message').notNullable()
      table.string('link', 255).nullable()
      table.boolean('is_read').defaultTo(false)
      table.json('metadata').nullable()

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['user_id', 'is_read'])
      table.index(['created_at'])
    })

    this.schema.createTable(this.gameCracksTable, (table) => {
      table.increments('id').primary()
      table
        .integer('game_id')
        .unsigned()
        .references('id')
        .inTable('games')
        .onDelete('SET NULL')
        .nullable()
      table.string('game_title', 255).notNullable()
      table.string('slug', 255).notNullable().unique()
      table.string('drm_protection', 255).notNullable()
      table.enum('status', ['cracked', 'uncracked', 'drm_free']).notNullable().defaultTo('uncracked')
      table.string('scene_group', 100).nullable()
      table.date('crack_date').nullable()
      table.string('days_until_crack', 100).nullable()
      table.text('performance_impact').nullable()
      table.text('notes').nullable()

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['status'])
      table.index(['drm_protection'])
    })
  }

  async down() {
    this.schema.dropTable(this.gameCracksTable)
    this.schema.dropTable(this.notificationsTable)
  }
}
