import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'voice_actors'

  async up() {
    const hasTable = await this.schema.hasTable(this.tableName)
    if (!hasTable) {
      this.schema.createTable(this.tableName, (table) => {
        table.increments('id').primary()
        table.string('name', 160).notNullable()
        table.string('slug', 180).notNullable().unique()
        table.string('short_bio', 300).nullable()
        table.text('biography').nullable()
        table.string('avatar_url', 500).nullable()
        table.string('wikipedia_url', 500).nullable()
        table.string('wikidata_id', 40).nullable()
        table.text('notable_works').nullable()

        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).nullable().defaultTo(this.now())

        table.index(['name'])
      })
    }

    this.schema.raw(
      'CREATE UNIQUE INDEX IF NOT EXISTS voice_actors_slug_lower_unique ON voice_actors (lower(trim(slug)));'
    )
  }

  async down() {
    this.schema.raw('DROP INDEX IF EXISTS voice_actors_slug_lower_unique;')
    this.schema.dropTableIfExists(this.tableName)
  }
}
