import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'crowdsourced_benchmarks'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable().primary()
      table
        .integer('game_id')
        .unsigned()
        .references('id')
        .inTable('games')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('cpu_id')
        .unsigned()
        .references('id')
        .inTable('hardware_cpus')
        .onDelete('RESTRICT')
        .notNullable()
      table
        .integer('gpu_id')
        .unsigned()
        .references('id')
        .inTable('hardware_gpus')
        .onDelete('RESTRICT')
        .notNullable()
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .nullable()

      table.integer('ram_gb').notNullable().defaultTo(16)
      table.string('resolution', 20).notNullable() // '1080p', '1440p', '4k'
      table.string('graphics_preset', 30).notNullable() // 'low', 'medium', 'high', 'ultra'
      table.decimal('avg_fps', 6, 2).notNullable()
      table.decimal('min_fps_1percent', 6, 2).notNullable()
      table.decimal('min_fps_01percent', 6, 2).notNullable()
      table.string('os', 100).nullable().defaultTo('Windows 11 64-bit')
      table.boolean('is_verified').notNullable().defaultTo(false)
      table.text('notes').nullable()
      table.integer('upvotes_count').notNullable().defaultTo(0)

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['game_id', 'resolution', 'graphics_preset'])
      table.index(['cpu_id', 'gpu_id'])
      table.index(['is_verified'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
