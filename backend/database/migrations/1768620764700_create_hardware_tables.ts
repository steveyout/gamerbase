import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    // CPUs Table
    this.schema.createTable('hardware_cpus', (table) => {
      table.increments('id').notNullable().primary()
      table.string('brand', 50).notNullable() // 'Intel', 'AMD', 'Apple'
      table.string('model', 150).notNullable()
      table.string('socket', 50).nullable()
      table.integer('cores').notNullable()
      table.integer('threads').notNullable()
      table.decimal('base_clock_ghz', 4, 2).notNullable()
      table.decimal('boost_clock_ghz', 4, 2).notNullable()
      table.integer('tdp_watts').notNullable()
      table.integer('synthetic_tier').notNullable().defaultTo(50) // 1 - 100 tier
      table.integer('single_thread_score').notNullable().defaultTo(0)
      table.integer('multi_thread_score').notNullable().defaultTo(0)
      table.integer('release_year').nullable()
      table.string('affiliate_url', 500).nullable()

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['brand', 'model'])
      table.index(['synthetic_tier'])
    })

    // GPUs Table
    this.schema.createTable('hardware_gpus', (table) => {
      table.increments('id').notNullable().primary()
      table.string('brand', 50).notNullable() // 'NVIDIA', 'AMD', 'Intel'
      table.string('model', 150).notNullable()
      table.string('architecture', 100).nullable()
      table.integer('vram_mb').notNullable()
      table.string('memory_type', 50).nullable() // 'GDDR6', 'GDDR6X', etc.
      table.integer('tdp_watts').notNullable()
      table.integer('synthetic_tier').notNullable().defaultTo(50) // 1 - 100 tier
      table.integer('synthetic_score').notNullable().defaultTo(0)
      table.string('direct_x_level', 50).notNullable().defaultTo('12 Ultimate')
      table.integer('release_year').nullable()
      table.string('affiliate_url', 500).nullable()

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['brand', 'model'])
      table.index(['synthetic_tier'])
      table.index(['synthetic_score'])
    })
  }

  async down() {
    this.schema.dropTable('hardware_gpus')
    this.schema.dropTable('hardware_cpus')
  }
}
