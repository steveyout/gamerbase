import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected adPlacementsTable = 'ad_placements'
  protected aiScrapeJobsTable = 'ai_scrape_jobs'

  async up() {
    const hasAds = await this.schema.hasTable(this.adPlacementsTable)
    if (!hasAds) {
      this.schema.createTable(this.adPlacementsTable, (table) => {
        table.increments('id')
        table.string('title', 200).notNullable()
        table.string('sponsor_name', 120).notNullable().defaultTo('GamerBase Partner')
        table.string('placement_zone', 80).notNullable().defaultTo('home_mid_banner').index()
        table.string('ad_format', 50).notNullable().defaultTo('native_card')
        table.string('target_url', 500).notNullable()
        table.string('image_url', 500).nullable()
        table.string('cta_label', 80).notNullable().defaultTo('Learn More')
        table.text('description').nullable()
        table.text('html_code').nullable()
        table.string('badge_text', 50).notNullable().defaultTo('SPONSORED')
        table.string('accent_color', 30).notNullable().defaultTo('#00F0FF')
        table.boolean('is_active').notNullable().defaultTo(true).index()
        table.integer('priority').notNullable().defaultTo(10)
        table.integer('impressions_count').notNullable().defaultTo(0)
        table.integer('clicks_count').notNullable().defaultTo(0)
        table.timestamp('starts_at', { useTz: true }).nullable()
        table.timestamp('ends_at', { useTz: true }).nullable()
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      })
    }

    const hasAiJobs = await this.schema.hasTable(this.aiScrapeJobsTable)
    if (!hasAiJobs) {
      this.schema.createTable(this.aiScrapeJobsTable, (table) => {
        table.increments('id')
        table.string('source_url', 1000).notNullable()
        table.string('target_type', 60).notNullable().defaultTo('community_post').index()
        table.string('persona_style', 80).notNullable().defaultTo('friendly_gamer')
        table.string('original_title', 500).nullable()
        table.text('original_excerpt').nullable()
        table.string('rewritten_title', 500).notNullable()
        table.text('rewritten_content').notNullable()
        table.jsonb('extracted_metadata').nullable()
        table.string('status', 40).notNullable().defaultTo('published').index()
        table.integer('created_record_id').nullable()
        table.integer('triggered_by').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL')
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      })
    }
  }

  async down() {
    this.schema.dropTableIfExists(this.aiScrapeJobsTable)
    this.schema.dropTableIfExists(this.adPlacementsTable)
  }
}
