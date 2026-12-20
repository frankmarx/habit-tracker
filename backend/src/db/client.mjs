// Database connection for the Lambda and the local server. DB_URL comes
// from the environment's secret (see config/secretsAccess.mjs). One small
// pool per Lambda container, created on first use and reused after that.
// Use Neon's pooled connection string (host contains -pooler).

import pg from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { loadSecrets } from '../config/secretsAccess.mjs'
import * as schema from './schema.mjs'

// pg treats sslmode=require (what Neon's connection strings use) as
// verify-full and prints a warning saying so. Ask for verify-full outright:
// same behavior, no warning.
function withVerifiedSsl(dbUrl) {
  const url = new URL(dbUrl)
  if (['prefer', 'require', 'verify-ca'].includes(url.searchParams.get('sslmode'))) {
    url.searchParams.set('sslmode', 'verify-full')
  }
  return url.toString()
}

export function connect(dbUrl, { max = 2 } = {}) {
  const pool = new pg.Pool({
    connectionString: withVerifiedSsl(dbUrl),
    max,
    idleTimeoutMillis: 30_000,
  })
  return { pool, db: drizzle(pool, { schema }) }
}

let pending = null

export function getDb() {
  pending ??= loadSecrets()
    .then((secrets) => connect(secrets.dbUrl).db)
    .catch((error) => {
      pending = null
      throw error
    })
  return pending
}
