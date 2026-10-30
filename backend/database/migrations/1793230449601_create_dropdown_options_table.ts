import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'dropdown_options'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('category', 60).notNullable().index()
      table.string('label', 120).notNullable()
      table.string('value', 120).notNullable()
      table.text('description').nullable()
      table.boolean('is_seeded').defaultTo(false).notNullable().index()
      table.integer('created_by').unsigned().references('id').inTable('users').onDelete('SET NULL').nullable()
      table.integer('sort_order').defaultTo(0).notNullable()
      table.boolean('is_active').defaultTo(true).notNullable().index()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.unique(['category', 'value'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
