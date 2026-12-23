import { betterAuth } from 'better-auth'
import { PostgresDialect } from 'kysely'
import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL is not set. See apps/web/.env.example.')
}

export const auth = betterAuth({
  database: {
    dialect: new PostgresDialect({ pool: new Pool({ connectionString }) }),
    type: 'postgres',
    // Supabase owns the `auth` schema and serves `public` through its Data API,
    // so users, sessions and password hashes live in a schema of their own.
    schemaName: 'better_auth'
  },
  emailAndPassword: { enabled: true }
})
