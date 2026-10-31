import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.raw('CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique ON users (LOWER(email));')
  }

  async down() {
    this.schema.raw('DROP INDEX IF EXISTS users_email_lower_unique;')
  }
}
