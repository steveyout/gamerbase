import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    // Games Table
    this.schema.createTable('games', (table) => {
      table.increments('id').notNullable().primary()
      table.string('title', 255).notNullable()
      table.string('slug', 255).notNullable().unique()
      table.text('description').nullable()
      table.date('release_date').nullable()
      table.string('genre', 100).nullable()
      table.string('developer', 150).nullable()
      table.string('publisher', 150).nullable()
      table.string('cover_url', 500).nullable()
      table.string('banner_url', 500).nullable()
      table.decimal('metacritic_score', 3, 1).nullable() // e.g. 9.4
      table.decimal('user_rating', 3, 1).notNullable().defaultTo(0)
      table.integer('rating_count').notNullable().defaultTo(0)
      table.integer('igdb_id').nullable().unique()

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['slug'])
      table.index(['title'])
      table.index(['genre'])
      table.index(['igdb_id'])
    })

    // Game System Requirements Table
    this.schema.createTable('game_requirements', (table) => {
      table.increments('id').notNullable().primary()
      table
        .integer('game_id')
        .unsigned()
        .references('id')
        .inTable('games')
        .onDelete('CASCADE')
        .notNullable()
      table.string('tier', 30).notNullable() // 'minimum', 'recommended', 'ultra'
      table.string('cpu_label', 200).notNullable()
      table.string('gpu_label', 200).notNullable()
      table.integer('cpu_tier').notNullable().defaultTo(40) // Minimum baseline tier (1-100)
      table.integer('gpu_tier').notNullable().defaultTo(40) // Minimum baseline tier (1-100)
      table.integer('min_ram_gb').notNullable().defaultTo(8)
      table.integer('min_vram_gb').notNullable().defaultTo(4)
      table.integer('storage_gb').notNullable().defaultTo(50)
      table.string('os', 100).notNullable().defaultTo('Windows 10 64-bit')
      table.string('direct_x', 50).notNullable().defaultTo('Version 12')
      table.string('target_resolution', 20).notNullable().defaultTo('1080p') // '1080p', '1440p', '4k'
      table.integer('target_fps').notNullable().defaultTo(60)

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['game_id', 'tier'])
    })
  }

  async down() {
    this.schema.dropTable('game_requirements')
    this.schema.dropTable('games')
  }
}
