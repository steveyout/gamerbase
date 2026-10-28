import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    // Boards
    this.schema.createTable('community_boards', (table) => {
      table.increments('id').notNullable().primary()
      table.string('name', 100).notNullable()
      table.string('slug', 100).notNullable().unique()
      table.text('description').nullable()
      table.jsonb('rules').nullable()
      table.integer('subscriber_count').notNullable().defaultTo(0)
      table.string('banner_url', 500).nullable()
      table.string('icon_url', 500).nullable()

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['slug'])
    })

    // Posts
    this.schema.createTable('community_posts', (table) => {
      table.increments('id').notNullable().primary()
      table
        .integer('board_id')
        .unsigned()
        .references('id')
        .inTable('community_boards')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .notNullable()
      table.string('title', 300).notNullable()
      table.string('slug', 350).notNullable().unique()
      table.text('content').notNullable()
      table.string('type', 30).notNullable().defaultTo('text') // 'text', 'link', 'image', 'poll'
      table.string('media_url', 500).nullable()
      table.integer('upvotes_count').notNullable().defaultTo(0)
      table.integer('downvotes_count').notNullable().defaultTo(0)
      table.integer('score').notNullable().defaultTo(0)
      table.integer('comments_count').notNullable().defaultTo(0)
      table.decimal('hot_rank', 14, 6).notNullable().defaultTo(0)
      table.boolean('is_pinned').notNullable().defaultTo(false)
      table.boolean('is_locked').notNullable().defaultTo(false)

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['board_id', 'hot_rank'])
      table.index(['board_id', 'created_at'])
      table.index(['user_id'])
      table.index(['score'])
    })

    // Hierarchical Comments Tree
    this.schema.createTable('community_comments', (table) => {
      table.increments('id').notNullable().primary()
      table
        .integer('post_id')
        .unsigned()
        .references('id')
        .inTable('community_posts')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('parent_id')
        .unsigned()
        .references('id')
        .inTable('community_comments')
        .onDelete('CASCADE')
        .nullable()
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .notNullable()
      table.text('content').notNullable()
      table.string('path', 255).notNullable().defaultTo('') // Materialized path: e.g. "00001.00004.00012"
      table.integer('depth').notNullable().defaultTo(0)
      table.integer('upvotes_count').notNullable().defaultTo(0)
      table.integer('downvotes_count').notNullable().defaultTo(0)
      table.integer('score').notNullable().defaultTo(0)
      table.boolean('is_deleted').notNullable().defaultTo(false)

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.index(['post_id', 'path'])
      table.index(['parent_id'])
      table.index(['user_id'])
      table.index(['score'])
    })

    // Deadlock-Safe Votes
    this.schema.createTable('community_votes', (table) => {
      table.increments('id').notNullable().primary()
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .notNullable()
      table.string('voteable_type', 30).notNullable() // 'post' or 'comment'
      table.integer('voteable_id').unsigned().notNullable()
      table.smallint('value').notNullable() // 1 for upvote, -1 for downvote

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).nullable()

      table.unique(['user_id', 'voteable_type', 'voteable_id'])
      table.index(['voteable_type', 'voteable_id'])
    })
  }

  async down() {
    this.schema.dropTable('community_votes')
    this.schema.dropTable('community_comments')
    this.schema.dropTable('community_posts')
    this.schema.dropTable('community_boards')
  }
}
