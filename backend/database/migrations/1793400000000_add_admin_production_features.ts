import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    // 1. Add ban fields to users table if not present
    const hasIsBanned = await this.schema.hasColumn('users', 'is_banned')
    if (!hasIsBanned) {
      this.schema.alterTable('users', (table) => {
        table.boolean('is_banned').notNullable().defaultTo(false)
        table.text('ban_reason').nullable()
        table.timestamp('banned_at').nullable()
      })
    }

    // 2. Create event_logs table for comprehensive audit trail
    const hasEventLogs = await this.schema.hasTable('event_logs')
    if (!hasEventLogs) {
      this.schema.createTable('event_logs', (table) => {
        table.increments('id').notNullable()
        table.string('event', 120).notNullable().index()
        table.string('category', 60).notNullable().defaultTo('system').index()
        table.string('severity', 20).notNullable().defaultTo('info').index()
        table
          .integer('actor_id')
          .unsigned()
          .nullable()
          .references('id')
          .inTable('users')
          .onDelete('SET NULL')
        table.string('actor', 255).notNullable()
        table.string('target_type', 80).nullable()
        table.string('target_id', 120).nullable()
        table.string('ip', 80).notNullable().defaultTo('127.0.0.1')
        table.text('details').notNullable()
        table.jsonb('metadata').nullable()
        table.timestamp('created_at').notNullable().index()
      })
    }

    // 3. Create system_backups table for database snapshots
    const hasSystemBackups = await this.schema.hasTable('system_backups')
    if (!hasSystemBackups) {
      this.schema.createTable('system_backups', (table) => {
        table.increments('id').notNullable()
        table.string('backup_key', 100).notNullable().unique()
        table.string('filename', 255).notNullable()
        table.bigInteger('size_bytes').notNullable().defaultTo(0)
        table.string('size_label', 60).notNullable()
        table.string('backup_type', 80).notNullable().defaultTo('On-Demand Snapshot')
        table.integer('tables_count').notNullable().defaultTo(16)
        table.integer('records_count').notNullable().defaultTo(0)
        table.string('checksum', 128).notNullable()
        table.string('status', 40).notNullable().defaultTo('Healthy')
        table
          .integer('created_by')
          .unsigned()
          .nullable()
          .references('id')
          .inTable('users')
          .onDelete('SET NULL')
        table.text('notes').nullable()
        table.jsonb('snapshot_meta').nullable()
        table.timestamp('created_at').notNullable().index()
      })
    }

    // 4. Create email_campaigns table for queued mass emails & communications
    const hasEmailCampaigns = await this.schema.hasTable('email_campaigns')
    if (!hasEmailCampaigns) {
      this.schema.createTable('email_campaigns', (table) => {
        table.increments('id').notNullable()
        table.string('subject', 255).notNullable()
        table.string('template_id', 80).notNullable().defaultTo('custom')
        table.string('audience', 80).notNullable().defaultTo('all_users')
        table.string('custom_recipient', 255).nullable()
        table.text('body_html').notNullable()
        table.string('channel', 40).notNullable().defaultTo('both')
        table.string('status', 40).notNullable().defaultTo('queued').index()
        table.integer('total_recipients').notNullable().defaultTo(0)
        table.integer('sent_count').notNullable().defaultTo(0)
        table.integer('failed_count').notNullable().defaultTo(0)
        table.string('job_id', 120).nullable()
        table
          .integer('triggered_by')
          .unsigned()
          .nullable()
          .references('id')
          .inTable('users')
          .onDelete('SET NULL')
        table.timestamp('created_at').notNullable().index()
        table.timestamp('completed_at').nullable()
      })
    }
  }

  async down() {
    this.schema.dropTableIfExists('email_campaigns')
    this.schema.dropTableIfExists('system_backups')
    this.schema.dropTableIfExists('event_logs')
    const hasIsBanned = await this.schema.hasColumn('users', 'is_banned')
    if (hasIsBanned) {
      this.schema.alterTable('users', (table) => {
        table.dropColumn('is_banned')
        table.dropColumn('ban_reason')
        table.dropColumn('banned_at')
      })
    }
  }
}
