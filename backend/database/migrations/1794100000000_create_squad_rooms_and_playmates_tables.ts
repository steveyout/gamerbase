import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected roomsTable = 'squad_rooms'
  protected membersTable = 'squad_room_members'
  protected messagesTable = 'squad_room_messages'
  protected playmatesTable = 'playmate_profiles'

  async up() {
    const hasRooms = await this.schema.hasTable(this.roomsTable)
    if (!hasRooms) {
      this.schema.createTable(this.roomsTable, (table) => {
        table.increments('id')
        table.integer('creator_user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE')
        table.string('creator_name', 120).notNullable()
        table.string('creator_avatar_url', 500).nullable()
        table.string('game_name', 150).notNullable().index()
        table.string('game_slug', 150).nullable().index()
        table.integer('game_id').unsigned().nullable().references('id').inTable('games').onDelete('SET NULL')
        table.string('game_cover_url', 500).nullable()
        table.string('title', 200).notNullable()
        table.text('description').nullable()
        table.string('country', 100).notNullable().defaultTo('Global').index()
        table.string('country_code', 10).notNullable().defaultTo('GL')
        table.string('language', 80).notNullable().defaultTo('English').index()
        table.string('platform', 50).notNullable().defaultTo('Crossplay')
        table.integer('max_players').notNullable().defaultTo(4)
        table.integer('current_players').notNullable().defaultTo(1)
        table.boolean('mic_required').notNullable().defaultTo(true)
        table.string('voice_channel', 80).notNullable().defaultTo('In-Game')
        table.string('playstyle', 60).notNullable().defaultTo('Casual')
        table.string('rank_tier', 80).nullable()
        table.string('host_in_game_id', 150).nullable()
        table.string('host_discord_tag', 150).nullable()
        table.string('room_code', 50).nullable()
        table.string('status', 30).notNullable().defaultTo('open').index() // 'open' | 'full' | 'in_game' | 'closed'
        table.timestamp('expires_at', { useTz: true }).nullable()
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      })
    }

    const hasMembers = await this.schema.hasTable(this.membersTable)
    if (!hasMembers) {
      this.schema.createTable(this.membersTable, (table) => {
        table.increments('id')
        table.integer('room_id').unsigned().notNullable().references('id').inTable(this.roomsTable).onDelete('CASCADE')
        table.integer('user_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL')
        table.string('role', 30).notNullable().defaultTo('member') // 'host' | 'member'
        table.string('display_name', 120).notNullable()
        table.string('avatar_url', 500).nullable()
        table.string('in_game_id', 150).nullable()
        table.string('discord_tag', 150).nullable()
        table.boolean('mic_available').notNullable().defaultTo(true)
        table.string('status', 30).notNullable().defaultTo('ready') // 'ready' | 'reserved'
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())

        table.index(['room_id', 'user_id'])
      })
    }

    const hasMessages = await this.schema.hasTable(this.messagesTable)
    if (!hasMessages) {
      this.schema.createTable(this.messagesTable, (table) => {
        table.increments('id')
        table.integer('room_id').unsigned().notNullable().references('id').inTable(this.roomsTable).onDelete('CASCADE')
        table.integer('user_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL')
        table.string('sender_name', 120).notNullable()
        table.string('sender_avatar_url', 500).nullable()
        table.text('content').notNullable()
        table.boolean('is_system').notNullable().defaultTo(false)
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())

        table.index(['room_id', 'created_at'])
      })
    }

    const hasPlaymates = await this.schema.hasTable(this.playmatesTable)
    if (!hasPlaymates) {
      this.schema.createTable(this.playmatesTable, (table) => {
        table.increments('id')
        table.integer('user_id').unsigned().notNullable().unique().references('id').inTable('users').onDelete('CASCADE')
        table.string('display_name', 120).notNullable()
        table.string('avatar_url', 500).nullable()
        table.string('country', 100).nullable().index()
        table.string('country_code', 10).nullable()
        table.string('language', 80).nullable().index()
        table.text('bio').nullable()
        table.string('pubg_id', 150).nullable()
        table.string('steam_id', 150).nullable()
        table.string('riot_id', 150).nullable()
        table.string('discord_tag', 150).nullable()
        table.string('epic_games_id', 150).nullable()
        table.string('xbox_gamertag', 150).nullable()
        table.string('psn_id', 150).nullable()
        table.json('favorite_games').nullable()
        table.string('playstyle', 60).notNullable().defaultTo('Casual')
        table.boolean('mic_preferred').notNullable().defaultTo(true)
        table.boolean('is_looking_for_squad').notNullable().defaultTo(true).index()
        table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
        table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      })
    }
  }

  async down() {
    this.schema.dropTableIfExists(this.messagesTable)
    this.schema.dropTableIfExists(this.membersTable)
    this.schema.dropTableIfExists(this.roomsTable)
    this.schema.dropTableIfExists(this.playmatesTable)
  }
}
