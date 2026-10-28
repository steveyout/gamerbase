import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable().primary()
      table.string('full_name').nullable()
      table.string('email', 254).notNullable().unique()
      table.string('password').notNullable()
      table.string('role', 30).notNullable().defaultTo('user') // 'user', 'moderator', 'admin'
      table.integer('karma').notNullable().defaultTo(0)
      table.string('avatar_url', 500).nullable()
      table.jsonb('hardware_profile').nullable() // cached client GPU/CPU/RAM config

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['email'])
      table.index(['role'])
      table.index(['karma'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
