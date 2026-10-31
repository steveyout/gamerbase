import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected contributionsTable = 'intel_contributions'
  protected cronFeedsTable = 'ai_scrape_cron_feeds'

  async up() {
    const hasContrib = await this.schema.hasTable(this.contributionsTable)
    if (!hasContrib) {
      this.schema.createTable(this.contributionsTable, (table) => {
        table.increments('id')
        table.string('game_slug', 150).notNullable().index()
        table.string('contribution_type', 40).notNullable() // 'voice_cast' | 'trailer'
        table.string('character_name', 150).nullable()
        table.string('actor_name', 150).nullable()
        table.string('role_type', 80).nullable()
        table.string('actor_avatar_url', 500).nullable()
        table.string('trailer_title', 250).nullable()
        table.string('youtube_id', 100).nullable()
        table.string('trailer_type', 80).nullable()
        table.string('duration', 50).nullable()
        table.string('source_url', 500).nullable()
        table.text('notes').nullable()
        table.integer('user_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL')
        table.string('contributor_name', 120).nullable()
        table.string('status', 30).notNullable().defaultTo('approved').index() // 'pending' | 'approved' | 'rejected'
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      })
    }

    const hasCron = await this.schema.hasTable(this.cronFeedsTable)
    if (!hasCron) {
      this.schema.createTable(this.cronFeedsTable, (table) => {
        table.increments('id')
        table.string('name', 150).notNullable()
        table.string('feed_type', 60).notNullable().index() // 'crack_status' | 'voice_cast_and_trailers' | 'benchmark' | 'community_post' | 'game'
        table.string('cron_expression', 80).notNullable().defaultTo('0 */6 * * *') // e.g. every 6h
        table.string('source_url', 500).notNullable()
        table.string('target_type', 60).notNullable().defaultTo('crack_status')
        table.string('ai_persona', 60).notNullable().defaultTo('drm_watcher')
        table.text('custom_instructions').nullable()
        table.boolean('is_active').notNullable().defaultTo(true).index()
        table.boolean('auto_publish').notNullable().defaultTo(true)
        table.timestamp('last_run_at', { useTz: true }).nullable()
        table.string('last_run_status', 40).nullable() // 'success' | 'failed' | 'running'
        table.text('last_run_message').nullable()
        table.integer('total_runs_count').notNullable().defaultTo(0)
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      })
    }
  }

  async down() {
    this.schema.dropTableIfExists(this.cronFeedsTable)
    this.schema.dropTableIfExists(this.contributionsTable)
  }
}
