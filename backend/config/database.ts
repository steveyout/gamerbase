import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/lucid'

const selectedConnection = (process.env.DB_CONNECTION === 'postgres' ? 'pg' : process.env.DB_CONNECTION) || 'pg'

const pgConfig = {
  client: 'pg' as const,
  connection: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'Yout254@',
    database: process.env.DB_DATABASE || 'gamerbase',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  },
  searchPath: process.env.DB_SCHEMA ? [process.env.DB_SCHEMA] : ['public'],
  pool: {
    min: 2,
    max: 20,
    idleTimeoutMillis: 30000,
    acquireTimeoutMillis: 60000,
  },
  migrations: {
    naturalSort: true,
    paths: ['database/migrations'],
  },
  debug: false,
}

const dbConfig = defineConfig({
  /**
   * Default connection used for all queries.
   * Can be switched dynamically via DB_CONNECTION='pg' | 'mysql' | 'sqlite'
   */
  connection: selectedConnection,

  connections: {
    /**
     * PostgreSQL connection for gaming intelligence workloads.
     */
    pg: pgConfig,
    postgres: pgConfig,

    /**
     * MySQL connection for XAMPP local development / production MySQL workloads.
     */
    mysql: {
      client: 'mysql2',
      connection: {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD ?? '',
        database: process.env.DB_DATABASE || 'gamerbase',
      },
      migrations: {
        naturalSort: true,
        paths: ['database/migrations'],
      },
      debug: false,
    },

    /**
     * SQLite connection for local development and rapid testing.
     */
    sqlite: {
      client: 'better-sqlite3',
      connection: {
        filename: app.tmpPath('db.sqlite3'),
      },
      useNullAsDefault: true,
      migrations: {
        naturalSort: true,
        paths: ['database/migrations'],
      },
      debug: false,
    },
  },
})

export default dbConfig
