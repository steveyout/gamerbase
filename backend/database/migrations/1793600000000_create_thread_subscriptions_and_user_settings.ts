import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'thread_subscriptions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable()
      table.integer('post_id').unsigned().references('id').inTable('community_posts').onDelete('CASCADE').notNullable()
      table.timestamp('created_at', { useTz: true }).notNullable()

      table.unique(['user_id', 'post_id'])
      table.index(['post_id'])
      table.index(['user_id'])
    })

    this.schema.alterTable('users', (table) => {
      table.text('bio').nullable()
      table.jsonb('notification_settings').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
    this.schema.alterTable('users', (table) => {
      table.dropColumn('bio')
      table.dropColumn('notification_settings')
    })
  }
}
