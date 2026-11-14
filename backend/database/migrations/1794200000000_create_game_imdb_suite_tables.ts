import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected watchlistsTable = 'game_watchlists'
  protected reviewsTable = 'game_reviews'
  protected reviewVotesTable = 'game_review_votes'
  protected triviaTable = 'game_trivia'

  async up() {
    // 1. User Game Watchlists / Backlog
    const hasWatchlists = await this.schema.hasTable(this.watchlistsTable)
    if (!hasWatchlists) {
      this.schema.createTable(this.watchlistsTable, (table) => {
        table.increments('id')
        table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE')
        table.integer('game_id').unsigned().notNullable().references('id').inTable('games').onDelete('CASCADE')
        table.string('status', 30).notNullable().defaultTo('plan_to_play') // 'plan_to_play' | 'playing' | 'completed' | 'on_hold' | 'dropped' | 'favorite'
        table.integer('rating').nullable() // 1-10
        table.string('platform', 50).nullable() // 'PC', 'PlayStation 5', 'Xbox Series X/S', 'Nintendo Switch', 'Steam Deck'
        table.decimal('hours_played', 6, 1).nullable().defaultTo(0)
        table.text('notes').nullable()
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())

        table.unique(['user_id', 'game_id'])
        table.index(['user_id', 'status'])
        table.index(['game_id', 'status'])
      })
    }

    // 2. User 10-Star Reviews with Spoilers & Platform
    const hasReviews = await this.schema.hasTable(this.reviewsTable)
    if (!hasReviews) {
      this.schema.createTable(this.reviewsTable, (table) => {
        table.increments('id')
        table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE')
        table.integer('game_id').unsigned().notNullable().references('id').inTable('games').onDelete('CASCADE')
        table.integer('rating').notNullable() // 1 to 10
        table.string('title', 200).nullable()
        table.text('content').notNullable()
        table.boolean('is_spoiler').notNullable().defaultTo(false)
        table.string('platform', 50).nullable()
        table.decimal('hours_played', 6, 1).nullable()
        table.integer('helpful_count').notNullable().defaultTo(0)
        table.integer('unhelpful_count').notNullable().defaultTo(0)
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())

        table.unique(['user_id', 'game_id'])
        table.index(['game_id', 'created_at'])
        table.index(['game_id', 'rating'])
      })
    }

    // 3. Helpful / Unhelpful Review Votes
    const hasReviewVotes = await this.schema.hasTable(this.reviewVotesTable)
    if (!hasReviewVotes) {
      this.schema.createTable(this.reviewVotesTable, (table) => {
        table.increments('id')
        table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE')
        table.integer('review_id').unsigned().notNullable().references('id').inTable(this.reviewsTable).onDelete('CASCADE')
        table.boolean('is_helpful').notNullable()
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())

        table.unique(['user_id', 'review_id'])
        table.index(['review_id', 'is_helpful'])
      })
    }

    // 4. IMDb-Style Trivia, Easter Eggs & Development Lore
    const hasTrivia = await this.schema.hasTable(this.triviaTable)
    if (!hasTrivia) {
      this.schema.createTable(this.triviaTable, (table) => {
        table.increments('id')
        table.integer('game_id').unsigned().notNullable().references('id').inTable('games').onDelete('CASCADE')
        table.integer('user_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL')
        table.string('category', 50).notNullable().defaultTo('trivia') // 'trivia' | 'easter_egg' | 'development' | 'lore'
        table.string('title', 200).nullable()
        table.text('content').notNullable()
        table.integer('upvotes').notNullable().defaultTo(0)
        table.boolean('is_verified').notNullable().defaultTo(true)
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())

        table.index(['game_id', 'category'])
      })
    }
  }

  async down() {
    this.schema.dropTableIfExists(this.triviaTable)
    this.schema.dropTableIfExists(this.reviewVotesTable)
    this.schema.dropTableIfExists(this.reviewsTable)
    this.schema.dropTableIfExists(this.watchlistsTable)
  }
}
