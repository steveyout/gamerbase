import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected crackSubmissionsTable = 'crack_submissions'
  protected crackSubmissionVotesTable = 'crack_submission_votes'

  async up() {
    this.schema.createTable(this.crackSubmissionsTable, (table) => {
      table.increments('id').primary()
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('game_id')
        .unsigned()
        .references('id')
        .inTable('games')
        .onDelete('SET NULL')
        .nullable()
      table.string('game_title', 255).notNullable()
      table.string('slug', 255).notNullable()
      table.enum('proposed_status', ['cracked', 'uncracked', 'drm_free']).notNullable()
      table.string('drm_protection', 255).notNullable().defaultTo('Denuvo')
      table.string('scene_group', 100).nullable()
      table.date('crack_date').nullable()
      table.string('proof_url', 500).nullable()
      table.text('notes').nullable()

      table.integer('upvotes_count').notNullable().defaultTo(1)
      table.integer('downvotes_count').notNullable().defaultTo(0)
      table.integer('score').notNullable().defaultTo(1)

      table.enum('verification_status', ['pending', 'verified', 'rejected']).notNullable().defaultTo('pending')
      table.boolean('karma_awarded').notNullable().defaultTo(false)

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['verification_status'])
      table.index(['slug'])
      table.index(['user_id'])
    })

    this.schema.createTable(this.crackSubmissionVotesTable, (table) => {
      table.increments('id').primary()
      table
        .integer('submission_id')
        .unsigned()
        .references('id')
        .inTable(this.crackSubmissionsTable)
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .notNullable()
      table.enum('vote_type', ['verify', 'flag_fake']).notNullable()
      table.string('reason', 255).nullable()

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.unique(['submission_id', 'user_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.crackSubmissionVotesTable)
    this.schema.dropTable(this.crackSubmissionsTable)
  }
}
